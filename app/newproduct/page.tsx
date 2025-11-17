"use client";

import React, { useEffect, useMemo, useState } from "react";

type Product = {
  id?: number | string;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: { rate: number; count: number } | null;
};

/* Convert a File to Base64 string for API */
const fileToBase64 = (file: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error("Failed to read file"));
    r.readAsDataURL(file);
  });

const toNumber = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);

export default function AddProductForm() {
  // form state
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // UI + data
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // fetch products once
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("https://fakestoreapi.com/products");
        if (!r.ok) throw new Error("Failed to fetch");
        const data = await r.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
        setProducts([]);
      }
    })();
  }, []);

  // simple validation
  const valid = title.trim() && description.trim() && category.trim() && Number(price) > 0 && imagePreview;

  // handle file input -> base64 preview
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) return setImagePreview(null);
    if (f.size > 5 * 1024 * 1024) return setMsg({ type: "err", text: "Image must be < 5MB" });
    try {
      setImagePreview(await fileToBase64(f));
    } catch {
      setMsg({ type: "err", text: "Could not read image" });
    }
  };

  // compute next id from current list
  const nextIdFrom = (list: Product[]) => Math.max(0, ...list.map((p) => toNumber(p.id))) + 1;

  // submit: POST then append to end (use functional update)
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return setMsg({ type: "err", text: "Fill all fields correctly" });

    setLoading(true);
    setMsg(null);

    const body = {
      title: title.trim(),
      price: Number(price),
      description: description.trim(),
      category: category.trim(),
      image: imagePreview || "",
    };

    try {
      const res = await fetch("https://fakestoreapi.com/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const text = await res.text();
      const data = (() => {
        try {
          return text ? JSON.parse(text) : null;
        } catch {
          return null;
        }
      })();

      if (!res.ok) throw new Error(data?.message ?? text ?? "API error");

      // add new product using latest prev state to compute id safely
      setProducts((prev) => {
        const returnedId = data?.id;
        const id = returnedId ?? nextIdFrom(prev);
        const created: Product = {
          id,
          title: data?.title ?? body.title,
          price: typeof data?.price === "number" ? data.price : body.price,
          description: data?.description ?? body.description,
          category: data?.category ?? body.category,
          image: data?.image ?? body.image,
          rating: data?.rating ?? { rate: 0, count: 0 },
        };
        return [...prev, created]; // append to end
      });

      setMsg({ type: "ok", text: `Added "${body.title}"` });
      setTitle("");
      setPrice("");
      setDescription("");
      setCategory("");
      setImagePreview(null);
    } catch (err: any) {
      console.error(err);
      setMsg({ type: "err", text: err?.message ?? "Unknown error" });
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(null), 4000);
    }
  };

  // render sorted by numeric id ascending so newest (highest id) appears last
  const sorted = useMemo(() => [...products].sort((a, b) => toNumber(a.id) - toNumber(b.id)), [products]);

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow text-black">
      <h2 className="text-2xl font-semibold mb-4">Add Product</h2>

      {msg && (
        <div className={`mb-4 p-2 rounded ${msg.type === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full border rounded px-2 py-1" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" type="number" step="0.01" className="w-full border rounded px-2 py-1" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" rows={3} className="w-full border rounded px-2 py-1" />
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="w-full border rounded px-2 py-1" />
        <input type="file" accept="image/*" onChange={onFile} className="block" />
        {imagePreview && <img src={imagePreview} alt="preview" className="w-32 h-32 object-contain border rounded mt-2" />}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!valid || loading}
            className={`px-4 py-1 rounded font-medium ${loading ? "bg-gray-300" : valid ? "bg-blue-600 text-white" : "bg-blue-200 text-blue-700"}`}
          >
            {loading ? "Submitting..." : "Add Product"}
          </button>

          <button
            type="button"
            onClick={() => {
              setTitle("");
              setPrice("");
              setDescription("");
              setCategory("");
              setImagePreview(null);
              setMsg(null);
            }}
            className="px-3 py-1 rounded border"
          >
            Reset
          </button>
        </div>
      </form>

      <section className="mt-6">
        <h3 className="text-lg font-medium mb-2">Products</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-2 py-1 text-left text-sm">ID</th>
                <th className="px-2 py-1 text-left text-sm">Title</th>
                <th className="px-2 py-1 text-left text-sm">Category</th>
                <th className="px-2 py-1 text-right text-sm">Price</th>
                <th className="px-2 py-1 text-left text-sm">Image</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-3 text-center text-sm text-gray-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                sorted.map((p) => (
                  <tr key={String(p.id) + p.title}>
                    <td className="px-2 py-1 text-sm">{p.id}</td>
                    <td className="px-2 py-1 text-sm">{p.title}</td>
                    <td className="px-2 py-1 text-sm">{p.category}</td>
                    <td className="px-2 py-1 text-sm text-right">${Number(p.price).toFixed(2)}</td>
                    <td className="px-2 py-1 text-sm">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="w-10 h-10 object-contain"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D'http%3A//www.w3.org/2000/svg'%20width%3D'120'%20height%3D'90'%3E%3Crect%20width%3D'100%25'%20height%3D'100%25'%20fill%3D'%23f3f4f6'/%3E%3Ctext%20x%3D'50%25'%20y%3D'50%25'%20dominant-baseline%3D'middle'%20text-anchor%3D'middle'%20fill%3D'%23888'%20font-size%3D'12'%3Eno%20image%3C/text%3E%3C/svg%3E";
                        }}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
