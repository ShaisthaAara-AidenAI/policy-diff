import io
import pdfplumber


def extract_lines(pdf_bytes: bytes) -> tuple[list[str], int]:
    """Extract text lines from PDF bytes. Returns (lines, page_count)."""
    lines = []
    page_count = 0
    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        page_count = len(pdf.pages)
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                for line in text.split("\n"):
                    stripped = line.strip()
                    if stripped:
                        lines.append(stripped)
    return lines, page_count


def extract_words_with_positions(
    pdf_bytes: bytes,
) -> tuple[list[dict], list[dict], int]:
    """Extract words with bounding-box positions from every page.

    Returns
    -------
    words : list[dict]
        Each dict has keys: text, page, x0, top, x1, bottom.
    page_dims : list[dict]
        Each dict has keys: width, height  (PDF points).
    page_count : int
    """
    words: list[dict] = []
    page_dims: list[dict] = []

    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        for page_idx, page in enumerate(pdf.pages):
            page_dims.append(
                {"width": float(page.width), "height": float(page.height)}
            )
            for w in page.extract_words(keep_blank_chars=False):
                words.append(
                    {
                        "text": w["text"],
                        "page": page_idx,
                        "x0": float(w["x0"]),
                        "top": float(w["top"]),
                        "x1": float(w["x1"]),
                        "bottom": float(w["bottom"]),
                    }
                )

    return words, page_dims, len(page_dims)
