// src/pages/FindQuestions.jsx
import { useEffect, useMemo, useState } from "react";
import { db } from "../firebase";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
} from "firebase/firestore";

export default function FindQuestions() {
    const [questions, setQuestions] = useState([]);
    const [expandedId, setExpandedId] = useState(null);

    // filters
    const [search, setSearch] = useState("");
    const [tagFilter, setTagFilter] = useState("");
    const [fromDate, setFromDate] = useState(""); // yyyy-mm-dd
    const [toDate, setToDate] = useState("");

    // small form to add a question
    const [newQ, setNewQ] = useState({ title: "", description: "", tag: "" });
    const [adding, setAdding] = useState(false);

    // live data
    useEffect(() => {
        const q = query(
            collection(db, "questions"),
            orderBy("createdAt", "desc")
        );
        const unsub = onSnapshot(q, (snap) => {
            const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setQuestions(rows);
        });
        return () => unsub();
    }, []);

    async function addQuestion(e) {
        e.preventDefault();
        if (!newQ.title.trim()) return;
        setAdding(true);
        try {
            await addDoc(collection(db, "questions"), {
                title: newQ.title.trim(),
                description: newQ.description.trim(),
                tag: newQ.tag.trim(),
                createdAt: serverTimestamp(),
            });
            setNewQ({ title: "", description: "", tag: "" });
        } finally {
            setAdding(false);
        }
    }

    async function remove(id) {
        await deleteDoc(doc(db, "questions", id));
    }

    // build tag options from data
    const allTags = useMemo(() => {
        const s = new Set(questions.map((q) => q.tag).filter(Boolean));
        return Array.from(s).sort();
    }, [questions]);

    // apply filters in memory (simple and fine for small lists)
    const filtered = questions.filter((q) => {
        const titleOk = q.title?.toLowerCase().includes(search.toLowerCase());

        const tagOk = tagFilter ? q.tag === tagFilter : true;

        const created = q.createdAt?.toDate?.() || q.createdAt || null;
        let dateOk = true;
        if (fromDate)
            dateOk = dateOk && created && created >= new Date(fromDate);
        if (toDate)
            dateOk =
                dateOk && created && created <= new Date(toDate + "T23:59:59");

        return titleOk && tagOk && dateOk;
    });

    return (
        <div
            style={{
                maxWidth: 900,
                margin: "20px auto",
                display: "grid",
                gap: 16,
            }}
        >
            <h2>Find Questions</h2>

            {/* Add new question */}
            <form
                onSubmit={addQuestion}
                style={{
                    display: "grid",
                    gap: 8,
                    border: "1px solid #eee",
                    padding: 12,
                    borderRadius: 8,
                }}
            >
                <strong>Add Question</strong>
                <input
                    placeholder="Title"
                    value={newQ.title}
                    onChange={(e) =>
                        setNewQ({ ...newQ, title: e.target.value })
                    }
                    required
                />
                <textarea
                    placeholder="Description"
                    value={newQ.description}
                    onChange={(e) =>
                        setNewQ({ ...newQ, description: e.target.value })
                    }
                    rows={3}
                />
                <input
                    placeholder="Tag (e.g. React)"
                    value={newQ.tag}
                    onChange={(e) => setNewQ({ ...newQ, tag: e.target.value })}
                />
                <button disabled={adding}>
                    {adding ? "Adding..." : "Add"}
                </button>
            </form>

            {/* Filters */}
            <div
                style={{
                    display: "grid",
                    gap: 8,
                    gridTemplateColumns: "1fr 200px 220px 220px",
                }}
            >
                <input
                    placeholder="Search title…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select
                    value={tagFilter}
                    onChange={(e) => setTagFilter(e.target.value)}
                >
                    <option value="">All tags</option>
                    {allTags.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </select>
                <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                />
                <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                />
            </div>

            {/* List */}
            <div style={{ display: "grid", gap: 12 }}>
                {filtered.map((q) => {
                    const created =
                        q.createdAt?.toDate?.() || q.createdAt || null;
                    const dateText = created ? created.toLocaleString() : "—";
                    const expanded = expandedId === q.id;

                    return (
                        <div
                            key={q.id}
                            style={{
                                border: "1px solid #ddd",
                                borderRadius: 10,
                                padding: 12,
                                boxShadow: "0 1px 2px rgba(0,0,0,.04)",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <div>
                                    <div style={{ fontWeight: 700 }}>
                                        {q.title}
                                    </div>
                                    <div
                                        style={{ fontSize: 12, color: "#666" }}
                                    >
                                        <span style={{ marginRight: 10 }}>
                                            #{q.tag || "untagged"}
                                        </span>
                                        <span>{dateText}</span>
                                    </div>
                                </div>
                                <div style={{ display: "flex", gap: 8 }}>
                                    <button
                                        onClick={() =>
                                            setExpandedId(
                                                expanded ? null : q.id
                                            )
                                        }
                                    >
                                        {expanded ? "Hide" : "Details"}
                                    </button>
                                    <button
                                        onClick={() => remove(q.id)}
                                        style={{ color: "#b00" }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>

                            {expanded && (
                                <div style={{ marginTop: 10, lineHeight: 1.5 }}>
                                    {q.description || <em>No description</em>}
                                </div>
                            )}
                        </div>
                    );
                })}
                {filtered.length === 0 && (
                    <p>No questions match your filters.</p>
                )}
            </div>
        </div>
    );
}
