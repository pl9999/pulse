import asyncio
import json
import os
from datetime import datetime, timezone
from pathlib import Path

from twikit import Client

# Map X handles to Pulse topic & display source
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
    words = "".join(ch.lower() if ch.isalnum() else " " for ch in text).split()
    return "-".join(words[:4]) or "x-post"


def extract_image(tweet) -> str:
    media = getattr(tweet, "media", None) or []
    for item in media:
        url = getattr(item, "media_url_https", None) or getattr(item, "media_url", None)
        if url and url.startswith("http"):
            return url
    return ""


async def main() -> None:
    auth_token = os.environ.get("X_AUTH_TOKEN", "").strip()
    ct0 = os.environ.get("X_CT0", "").strip()
    if not auth_token or not ct0:
        raise SystemExit("Missing X_AUTH_TOKEN or X_CT0 environment variables.")

    client = Client("en-US")
    client.set_cookies({"auth_token": auth_token, "ct0": ct0})

    posts = []
    for acct in ACCOUNTS:
        try:
            user = await client.get_user_by_screen_name(acct["handle"])
            tweets = await user.get_tweets("Tweets", count=MAX_PER_ACCOUNT)
            for tweet in tweets[:MAX_PER_ACCOUNT]:
                text = (getattr(tweet, "text", "") or "").strip()
                if not text:
                    continue
                first_line = text.splitlines()[0].strip()
                title = first_line[:160] + ("..." if len(first_line) > 160 else "")
                summary = text[len(first_line):].strip()[:220]
                created_at = getattr(tweet, "created_at_datetime", None)
                if created_at is not None:
                    if created_at.tzinfo is None:
                        created_at = created_at.replace(tzinfo=timezone.utc)
                    pub_date = created_at.isoformat()
                else:
                    pub_date = datetime.now(timezone.utc).isoformat()

                tweet_id = str(getattr(tweet, "id", ""))
                url = f"https://x.com/{acct['handle']}/status/{tweet_id}" if tweet_id else f"https://x.com/{acct['handle']}"

                posts.append({
                    "id": f"x-{tweet_id or hash(url)}",
                    "cluster": make_cluster(title),
                    "topic": acct["topic"],
                    "source": acct["source"],
                    "title": title,
                    "summary": summary,
                    "url": url,
                    "pubDate": pub_date,
                    "image": extract_image(tweet),
                })
        except Exception as exc:
            print(f"Skipping @{acct['handle']}: {exc}")

    # Keep previous file if X blocked every request in this run
    if posts:
        posts.sort(key=lambda p: p.get("pubDate", ""), reverse=True)
        OUTPUT_PATH.write_text(json.dumps(posts, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Wrote {len(posts)} posts to {OUTPUT_PATH}")
    else:
        print("No posts fetched; leaving existing x-posts.json unchanged.")


if __name__ == "__main__":
    asyncio.run(main())
