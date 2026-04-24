import uvicorn
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

from extractor import extract_words_with_positions
from differ import compute_highlights

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/diff")
async def diff_pdfs(
    old_pdf: UploadFile = File(...),
    new_pdf: UploadFile = File(...),
):
    old_bytes = await old_pdf.read()
    new_bytes = await new_pdf.read()

    old_words, old_dims, old_pages = extract_words_with_positions(old_bytes)
    new_words, new_dims, new_pages = extract_words_with_positions(new_bytes)

    result = compute_highlights(old_words, new_words, old_dims, new_dims)

    return {
        "old_doc": {
            "name": old_pdf.filename,
            "page_count": old_pages,
            "page_dims": old_dims,
        },
        "new_doc": {
            "name": new_pdf.filename,
            "page_count": new_pages,
            "page_dims": new_dims,
        },
        **result,
    }


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
