import difflib


def _word_diff(old_text: str, new_text: str) -> tuple[list[dict], list[dict]]:
    """Compute word-level diff between two strings.
    Returns lists of {text, changed} tokens for old and new sides."""
    old_words = old_text.split()
    new_words = new_text.split()
    matcher = difflib.SequenceMatcher(None, old_words, new_words)

    old_tokens = []
    new_tokens = []

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for w in old_words[i1:i2]:
                old_tokens.append({"text": w, "changed": False})
            for w in new_words[j1:j2]:
                new_tokens.append({"text": w, "changed": False})
        elif tag == "replace":
            for w in old_words[i1:i2]:
                old_tokens.append({"text": w, "changed": True})
            for w in new_words[j1:j2]:
                new_tokens.append({"text": w, "changed": True})
        elif tag == "delete":
            for w in old_words[i1:i2]:
                old_tokens.append({"text": w, "changed": True})
        elif tag == "insert":
            for w in new_words[j1:j2]:
                new_tokens.append({"text": w, "changed": True})

    return old_tokens, new_tokens


def compute_diff(old_lines: list[str], new_lines: list[str]) -> dict:
    """Compute a structural diff between two lists of text lines.
    For replace sections, includes word-level diff tokens."""
    matcher = difflib.SequenceMatcher(None, old_lines, new_lines)
    sections = []
    stats = {"equal": 0, "insert": 0, "delete": 0, "replace": 0}

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        section = {
            "tag": tag,
            "old_lines": old_lines[i1:i2],
            "new_lines": new_lines[j1:j2],
        }

        if tag == "replace":
            old_text = " ".join(old_lines[i1:i2])
            new_text = " ".join(new_lines[j1:j2])
            old_tokens, new_tokens = _word_diff(old_text, new_text)
            section["old_tokens"] = old_tokens
            section["new_tokens"] = new_tokens

        sections.append(section)

        if tag == "equal":
            stats["equal"] += i2 - i1
        elif tag == "insert":
            stats["insert"] += j2 - j1
        elif tag == "delete":
            stats["delete"] += i2 - i1
        elif tag == "replace":
            stats["replace"] += max(i2 - i1, j2 - j1)

    return {"sections": sections, "stats": stats}


# ---------------------------------------------------------------------------
# Highlight-based diff (for PDF overlay view)
# ---------------------------------------------------------------------------


def _merge_highlights(highlights: list[dict]) -> list[dict]:
    """Merge adjacent highlights of the same type on the same line."""
    if not highlights:
        return highlights

    sorted_h = sorted(highlights, key=lambda h: (h["top"], h["x0"]))
    merged = [sorted_h[0].copy()]

    for h in sorted_h[1:]:
        prev = merged[-1]
        # Same type, same baseline (within 2 pt), horizontal gap < 4 pt
        if (
            h["type"] == prev["type"]
            and abs(h["top"] - prev["top"]) < 2
            and h["x0"] - prev["x1"] < 4
        ):
            prev["x1"] = max(prev["x1"], h["x1"])
            prev["bottom"] = max(prev["bottom"], h["bottom"])
        else:
            merged.append(h.copy())

    return merged


def compute_highlights(
    old_words: list[dict],
    new_words: list[dict],
    old_dims: list[dict],
    new_dims: list[dict],
) -> dict:
    """Word-level diff returning highlight rectangles per page.

    Parameters
    ----------
    old_words, new_words : list[dict]
        Each dict has: text, page, x0, top, x1, bottom.
    old_dims, new_dims : list[dict]
        Page dimensions: width, height.

    Returns
    -------
    dict with keys: stats, old_highlights, new_highlights.
    Highlights are keyed by page index (as string) -> list of rects.
    """
    old_texts = [w["text"] for w in old_words]
    new_texts = [w["text"] for w in new_words]

    matcher = difflib.SequenceMatcher(None, old_texts, new_texts, autojunk=False)

    old_highlights: dict[int, list[dict]] = {}
    new_highlights: dict[int, list[dict]] = {}
    stats = {"equal": 0, "insert": 0, "delete": 0, "replace": 0}

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            stats["equal"] += i2 - i1
            continue

        if tag == "delete":
            stats["delete"] += i2 - i1
            for w in old_words[i1:i2]:
                old_highlights.setdefault(w["page"], []).append(
                    {
                        "x0": w["x0"],
                        "top": w["top"],
                        "x1": w["x1"],
                        "bottom": w["bottom"],
                        "type": "delete",
                    }
                )

        elif tag == "insert":
            stats["insert"] += j2 - j1
            for w in new_words[j1:j2]:
                new_highlights.setdefault(w["page"], []).append(
                    {
                        "x0": w["x0"],
                        "top": w["top"],
                        "x1": w["x1"],
                        "bottom": w["bottom"],
                        "type": "insert",
                    }
                )

        elif tag == "replace":
            stats["replace"] += max(i2 - i1, j2 - j1)
            for w in old_words[i1:i2]:
                old_highlights.setdefault(w["page"], []).append(
                    {
                        "x0": w["x0"],
                        "top": w["top"],
                        "x1": w["x1"],
                        "bottom": w["bottom"],
                        "type": "replace",
                    }
                )
            for w in new_words[j1:j2]:
                new_highlights.setdefault(w["page"], []).append(
                    {
                        "x0": w["x0"],
                        "top": w["top"],
                        "x1": w["x1"],
                        "bottom": w["bottom"],
                        "type": "replace",
                    }
                )

    # Merge adjacent rects per page for cleaner visuals
    for pg in old_highlights:
        old_highlights[pg] = _merge_highlights(old_highlights[pg])
    for pg in new_highlights:
        new_highlights[pg] = _merge_highlights(new_highlights[pg])

    return {
        "stats": stats,
        "old_highlights": {str(k): v for k, v in old_highlights.items()},
        "new_highlights": {str(k): v for k, v in new_highlights.items()},
    }
