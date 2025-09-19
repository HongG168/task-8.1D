// src/pages/Post.jsx
import { useRef, useState } from "react";
import { db, storage } from "../firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function Post() {
    const [form, setForm] = useState({
        title: "",
        abstract: "",
        body: "",
        tags: "", // comma separated
    });

    const [file, setFile] = useState(null);
    const [fileName, setFileName] = useState("");
    const [preview, setPreview] = useState("");

    const [uploadedUrl, setUploadedUrl] = useState(""); // set when user clicks Upload
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState("");

    const inputRef = useRef(null);

    function onChange(e) {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    }

    function onFileChange(e) {
        const f = e.target.files?.[0];
        setFile(f || null);
        setFileName(f ? f.name : "");
        setPreview(f ? URL.createObjectURL(f) : "");
        setUploadedUrl(""); // reset if new file picked
    }

    async function handleManualUpload() {
        if (!file) return;
        try {
            setUploading(true);
            setMsg("");
            const path = `article-images/${Date.now()}-${file.name}`;
            const storageRef = ref(storage, path);
            await uploadBytes(storageRef, file);
            const url = await getDownloadURL(storageRef);
            setUploadedUrl(url);
            setMsg("✅ Image uploaded. You can now Post.");
        } catch (e) {
            console.error(e);
            setMsg("❌ Image upload failed.");
        } finally {
            setUploading(false);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setMsg("");

        try {
            // Use URL from manual upload if present; otherwise upload now (if file chosen)
            let imageUrl = uploadedUrl;
            if (!imageUrl && file) {
                const path = `article-images/${Date.now()}-${file.name}`;
                const storageRef = ref(storage, path);
                await uploadBytes(storageRef, file);
                imageUrl = await getDownloadURL(storageRef);
            }

            const tagsArray = form.tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean);

            await addDoc(collection(db, "articles"), {
                title: form.title.trim(),
                abstract: form.abstract.trim(),
                body: form.body.trim(),
                tags: tagsArray,
                imageUrl,
                createdAt: serverTimestamp(),
            });

            setMsg("✅ Article posted!");
            setForm({ title: "", abstract: "", body: "", tags: "" });
            setFile(null);
            setFileName("");
            setPreview("");
            setUploadedUrl("");
        } catch (err) {
            console.error(err);
            setMsg("❌ Failed to post. Check console.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div style={{ maxWidth: 800, margin: "20px auto" }}>
            <h2>New Article</h2>

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
                <label>
                    Title
                    <input
                        name="title"
                        value={form.title}
                        onChange={onChange}
                        required
                        placeholder="Enter a descriptive title"
                    />
                </label>

                <label>
                    Abstract
                    <textarea
                        name="abstract"
                        value={form.abstract}
                        onChange={onChange}
                        rows={3}
                        placeholder="Enter a 1-paragraph abstract"
                    />
                </label>

                <label>
                    Article Text
                    <textarea
                        name="body"
                        value={form.body}
                        onChange={onChange}
                        rows={8}
                        placeholder="Write your article…"
                    />
                </label>

                <label>
                    Tags (comma separated)
                    <input
                        name="tags"
                        value={form.tags}
                        onChange={onChange}
                        placeholder="e.g., react, firebase"
                    />
                </label>

                {/* ==== Image picker styled like the mockup (no red box) ==== */}
                <div className="imageBox">
                    <label className="title">Add an image:</label>

                    {/* hidden native file input */}
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        onChange={onFileChange}
                        style={{ display: "none" }}
                    />

                    {/* filename + Browse + Upload buttons */}
                    <div className="imageRow--mock">
                        <input
                            className="fileNameBox"
                            value={fileName}
                            readOnly
                            placeholder=""
                        />
                        <button
                            type="button"
                            className="btn-gray"
                            onClick={() => inputRef.current?.click()}
                        >
                            Browse
                        </button>
                        <button
                            type="button"
                            className="btn-gray"
                            onClick={handleManualUpload}
                            disabled={!file || uploading}
                        >
                            {uploading ? "Uploading…" : "Upload"}
                        </button>
                    </div>

                    {/* optional preview + uploaded indicator */}
                    {preview && (
                        <div className="imagePreviewRow">
                            <img
                                src={preview}
                                alt="preview"
                                className="thumb"
                            />
                            {uploadedUrl && (
                                <span
                                    style={{
                                        color: "#0b6b0b",
                                        fontWeight: 600,
                                    }}
                                >
                                    Uploaded ✔
                                </span>
                            )}
                        </div>
                    )}
                </div>
                {/* ======================================================== */}

                <button disabled={saving}>
                    {saving ? "Posting..." : "Post"}
                </button>
                {msg && <p>{msg}</p>}
            </form>
        </div>
    );
}
