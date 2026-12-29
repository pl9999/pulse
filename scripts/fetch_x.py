import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ACCOUNTS = [
    {"handle": "elonmusk", "topic": "Technology", "source": "Elon Musk"},
    {"handle": "NASA", "topic": "Technology", "source": "NASA"},
    {"handle": "F1", "topic": "Formula 1", "source": "F1.com"},
    {"handle": "BBCBreaking", "topic": "News", "source": "BBC"},
    {"handle": "Reuters", "topic": "News", "source": "Reuters"},
    {"handle": "Polymarket", "topic": "News", "source": "Polymarket"},
]

MAX_PER_ACCOUNT = 5
OUTPUT_PATH = Path("x-posts.json")


def make_cluster(text: str) -> str:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return "-".join(words[:4]) or "x-post"


def fetch_syndication_html(handle: str) -> str:
    url = f"https://syndication.twitter.com/srv/timeline-profile/screen-name/{handle}"
    req = Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
    )
    with urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8", errors="replace")


def parse_posts_from_next_data(html: str, acct: dict) -> list[dict]:
    match = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', html, re.S)
    if not match:
        return []
    try:
        payload = json.loads(match.group(1))
    except json.JSONDecodeError:
        return []

    entries = (
        payload.get("props", {})
        .get("pageProps", {})
        .get("timeline", {})
        .get("entries", [])
    )
    out = []
    for entry in entries:
        content = entry.get("content", {})
        tweet = content.get("tweet") or {}
        text = (tweet.get("full_text") or tweet.get("text") or "").strip()
        if not text:
            continue
        tweet_id = str(tweet.get("id_str") or entry.get("entry_id") or "")
        first_line = text.splitlines()[0].strip()
        title = first_line[:160] + ("..." if len(first_line) > 160 else "")
        summary = text[len(first_line):].strip()[:220]
        created_at = tweet.get("created_at") or ""
        try:
            pub_date = datetime.strptime(created_at, "%a %b %d %H:%M:%S %z %Y").astimezone(timezone.utc).isoformat()
        except Exception:
            pub_date = datetime.now(timezone.utc).isoformat()

        media = (tweet.get("entities") or {}).get("media") or []
        image = ""
        for m in media:
            url = m.get("media_url_https") or m.get("media_url") or ""
            if url.startswith("http"):
                image = url
                break

        url = f"https://x.com/{acct['handle']}/status/{tweet_id}" if tweet_id else f"https://x.com/{acct['handle']}"
        out.append({
            "id": f"x-{tweet_id or abs(hash(url))}",
            "cluster": make_cluster(title),
            "topic": acct["topic"],
            "source": acct["source"],
            "title": title,
            "summary": summary,
            "url": url,
            "pubDate": pub_date,
            "image": image,
        })
        if len(out) >= MAX_PER_ACCOUNT:
            break
    return out


def main() -> None:
    # Cookies are read so the workflow contract stays intact, though unauthenticated
    # syndication does not require sending session cookies to third-party hosts.
    _auth_token = os.environ.get("X_AUTH_TOKEN", "").strip()
    _ct0 = os.environ.get("X_CT0", "").strip()

    posts = []
    for acct in ACCOUNTS:
        try:
            html = fetch_syndication_html(acct["handle"])
            items = parse_posts_from_next_data(html, acct)
            posts.extend(items)
            print(f"@{acct['handle']}: {len(items)} items")
        except (HTTPError, URLError, Exception) as exc:
            print(f"Skipping @{acct['handle']}: {exc}")

    if posts:
        posts.sort(key=lambda p: p.get("pubDate", ""), reverse=True)
        OUTPUT_PATH.write_text(json.dumps(posts, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Wrote {len(posts)} posts to {OUTPUT_PATH}")
    else:
        print("No posts fetched; leaving existing x-posts.json unchanged.")


if __name__ == "__main__":
    main()
