import Image from "next/image";
import React from "react";

// Define the type for our product data (matches the API)
type Product = {
  id: number;
  title: string;
  category: string;
  price: number;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
};

// Async function to fetch data on the server
async function getProducts(): Promise<Product[]> {
  const res = await fetch("https://fakestoreapi.com/products", {
    cache: "no-store", // Get fresh data every time
  });

  if (!res.ok) {
    throw new Error("Failed to fetch products from API");
  }

  return res.json();
}

// This is an async Server Component
export default async function ProductsPage() {
  // Wait for the product data to be fetched
  const products = await getProducts();

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Products from API</h1>

      <div className="shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Rating</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Stock</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Image</th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-100">
            {/* Loop over the products array to create a table row for each */}
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-black">{product.id}</td>
                <td className="px-6 py-4 text-black">{product.title}</td>
                <td className="px-6 py-4 text-black">{product.category}</td>
                <td className="px-6 py-4 text-black">${product.price.toFixed(2)}</td>
                <td className="px-6 py-4 text-center text-black">{product.rating.rate.toFixed(1)}</td>
                <td className="px-6 py-4 text-center text-black">{product.rating.count}</td>
                <td className="px-6 py-4">
                  <Image
                    src={product.image}
                    alt={product.title}
                    width={60}
                    height={60}
                    className="object-contain"
                    unoptimized={true} // Bypasses Next.js image config
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}