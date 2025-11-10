"use client";

import { useEffect, useState } from "react";
import React from "react";
import Image from "next/image"; // 1. Import the Image component

// Define the type for the product data
type Product = {
  id: number;
  title: string;
  price: number;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
};

// Helper component for rendering stars
function StarRating({ rate }: { rate: number }) {
  const roundedRate = Math.round(rate);
  const stars = [];
  for (let i = 0; i < 5; i++) {
    if (i < roundedRate) {
      stars.push(<span key={i} className="text-yellow-400">★</span>);
    } else {
      stars.push(<span key={i} className="text-gray-300">★</span>);
    }
  }
  return <div className="flex text-lg">{stars}</div>;
}

// Main component exported as default
export default function ProductCards() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch products from API");
        }
        return res.json();
      })
      .then((data: Product[]) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <p className="text-xl text-gray-600">Loading products...</p>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Main Page Title */}
      <h1 className="text-3xl font-bold text-center mb-8 text-white-600">
        Product Catalog
      </h1>

      <div className="grid grid-cols-2 gap-4 bg-white">
        {products.map((product) => (
          <div
            key={product.id}
            className="border border-gray-200 rounded-lg overflow-hidden flex flex-col justify-between" // Added rounded-lg and overflow-hidden
          >
            {/* 2. Add the Image container */}
            <div className="relative w-full h-48 bg-gray-100">
              <Image
                src={product.image}
                alt={product.title}
                fill
                className="object-contain p-4" // Use object-contain to fit the image
                unoptimized={true} // 3. Add unoptimized to prevent the error
              />
            </div>

            {/* Product Info container */}
            <div className="p-4 flex flex-col flex-grow">
              <div>
                {/* Product Title */}
                <h3 className="font-bold text-black text-lg mb-1 leading-tight">
                  {product.title}
                </h3>

                {/* Product Category */}
                <p className="text-sm text-gray-600 mb-2">
                  {product.category || "Uncategorized"}
                </p>

                {/* Star Rating */}
                {product.rating && product.rating.rate > 0 && (
                  <div className="flex items-center mb-2">
                    <StarRating rate={product.rating.rate} />
                  </div>
                )}
              </div>

              {/* Product Price */}
              <div className="mt-auto">
                <span className="text-xl font-bold text-black">
                  ${product.price.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}