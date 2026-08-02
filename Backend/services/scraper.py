import logging
import re
import httpx
from bs4 import BeautifulSoup
from urllib.parse import urlparse

# Paywall / truncation detection signals
PAYWALL_SIGNALS = [
    "member-only story",
    "members-only",
    "subscribe to continue",
    "sign in to read",
    "this story is only available to premium members",
    "unlock this story",
    "join medium",
    "get unlimited access",
    "this article is for subscribers",
    "subscribe to read",
]

# Text that indicates content was cut off by a paywall
TRUNCATION_ENDINGS = ["…", "...", "\u2026"]


logger = logging.getLogger(__name__)

# Priority tag selectors to try for main content
CONTENT_SELECTORS = [
    "main",
    "article",
    "[role='main']",
    ".content",
    ".main-content",
    ".post-body",
    "#content",
    "#main",
]

def _extract_meta_content(soup: BeautifulSoup, url: str, domain: str) -> str:
    """Extract meaningful content from meta tags for JS-heavy pages."""
    parts = []

    og_title = soup.find("meta", property="og:title")
    og_desc = soup.find("meta", property="og:description")
    meta_desc = soup.find("meta", attrs={"name": "description"})
    og_site = soup.find("meta", property="og:site_name")
    keywords = soup.find("meta", attrs={"name": "keywords"})

    if og_title and og_title.get("content"):
        parts.append(f"Title: {og_title['content'].strip()}")
    if og_site and og_site.get("content"):
        parts.append(f"Site: {og_site['content'].strip()}")
    if og_desc and og_desc.get("content"):
        parts.append(f"Description: {og_desc['content'].strip()}")
    elif meta_desc and meta_desc.get("content"):
        parts.append(f"Description: {meta_desc['content'].strip()}")
    if keywords and keywords.get("content"):
        parts.append(f"Keywords: {keywords['content'].strip()}")

    # Try extracting any visible text from noscript tags
    for noscript in soup.find_all("noscript"):
        ns_text = noscript.get_text(strip=True)
        if len(ns_text) > 30:
            parts.append(f"Page content: {ns_text[:500]}")

    if parts:
        return " | ".join(parts)

    return ""


async def fetch_url_content(url: str) -> dict:
    """
    Server-side fetch of webpage content using httpx and BeautifulSoup.

    Strategy:
    1. Fetch HTML with a real browser User-Agent.
    2. Try targeted semantic content selectors (main, article, #content, etc.).
    3. Fall back to full page text extraction.
    4. If body is JS-rendered (empty), extract Open Graph / meta description tags.
    5. Surface a clear notice when meaningful content cannot be extracted.
    """
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "https://" + url

    domain = urlparse(url).netloc or "web-source"

    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
        ),
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
    }

    try:
        async with httpx.AsyncClient(timeout=20.0, follow_redirects=True, headers=headers) as client:
            response = await client.get(url)
            response.raise_for_status()

            soup = BeautifulSoup(response.text, "html.parser")

            # --- Extract page title ---
            page_title = (
                soup.title.string.strip()
                if soup.title and soup.title.string
                else soup.find("meta", property="og:title") and soup.find("meta", property="og:title").get("content", "").strip()
                or f"Page from {domain}"
            )

            # --- Remove noise elements ---
            for element in soup(["script", "style", "nav", "footer", "header", "noscript", "svg", "iframe", "form", "aside"]):
                element.decompose()

            # --- Strategy 1: Try semantic content selectors ---
            cleaned_text = ""
            for selector in CONTENT_SELECTORS:
                target = soup.select_one(selector)
                if target:
                    block_text = " ".join(target.get_text(separator=" ", strip=True).split())
                    if len(block_text) > 200:
                        cleaned_text = block_text
                        logger.info(f"Extracted content via selector '{selector}' for {domain}: {len(cleaned_text)} chars")
                        break

            # --- Strategy 2: Full body text fallback ---
            if len(cleaned_text) < 200:
                full_text = " ".join(soup.get_text(separator=" ", strip=True).split())
                if len(full_text) > len(cleaned_text):
                    cleaned_text = full_text

            # --- Strategy 3: JS-rendered page – extract meta tags ---
            if len(cleaned_text) < 100:
                # Re-parse original soup (before we destructively decomposed above)
                fresh_soup = BeautifulSoup(response.text, "html.parser")
                meta_text = _extract_meta_content(fresh_soup, url, domain)

                if meta_text:
                    cleaned_text = (
                        f"[Note: This page renders content via JavaScript and full text could not be extracted.] "
                        f"Metadata available: {meta_text}. Source URL: {url}"
                    )
                    logger.warning(f"JS-rendered page detected for {url}. Using meta tags. Meta: {meta_text[:200]}")
                else:
                    cleaned_text = (
                        f"[Note: This page is JavaScript-rendered and no extractable text content was found. "
                        f"The page at {url} (domain: {domain}) could not be scraped with a static HTTP client. "
                        f"Consider using a headless browser for this URL.]"
                    )
                    logger.warning(f"Completely empty page for {url} — JS-only, no meta tags.")

            # Clean up excessive whitespace
            cleaned_text = re.sub(r"\s{3,}", " ", cleaned_text).strip()

            # --- Paywall / truncation detection ---
            lower_text = cleaned_text.lower()
            is_paywalled = any(signal in lower_text for signal in PAYWALL_SIGNALS)
            is_truncated = any(cleaned_text.rstrip().endswith(end) for end in TRUNCATION_ENDINGS)

            if is_paywalled or is_truncated:
                notice = (
                    "[⚠️ Paywall / Truncated Content Notice]: "
                    "This page appears to be behind a paywall or login wall. "
                    "Only the publicly visible preview text was extracted — "
                    "the full article content requires authentication (e.g. Medium membership, subscription). "
                    f"Source: {url}\n\n"
                )
                cleaned_text = notice + cleaned_text
                logger.warning(f"Paywall/truncation detected for {url}. Prepending notice.")

            logger.info(f"Fetched URL {url}: {len(cleaned_text)} chars extracted.")

            return {
                "title": page_title if isinstance(page_title, str) else f"Page from {domain}",
                "content": cleaned_text,
                "domain": domain,
                "url": url
            }

    except httpx.HTTPStatusError as e:
        msg = f"HTTP {e.response.status_code} error fetching {url}: {e}"
        logger.error(msg)
        return {
            "title": f"Error fetching page from {domain}",
            "content": f"[HTTP Error {e.response.status_code}]: Could not fetch the page at {url}. The server returned an error.",
            "domain": domain,
            "url": url
        }
    except httpx.TimeoutException:
        msg = f"Timeout fetching {url}"
        logger.error(msg)
        return {
            "title": f"Timeout for {domain}",
            "content": f"[Timeout]: The page at {url} took too long to respond. Please check the URL or try again.",
            "domain": domain,
            "url": url
        }
    except Exception as e:
        logger.error(f"Unexpected error fetching URL {url}: {e}")
        return {
            "title": f"Page from {domain}",
            "content": f"[Error]: Could not retrieve content from {url}. Reason: {str(e)}",
            "domain": domain,
            "url": url
        }
