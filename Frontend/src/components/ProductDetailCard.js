import React from "react";
import ImageCarousel from "./ImageCarousel";

function ProductDetailCard({ product }) {
  if (!product)
    return <div className="bg-white p-6 rounded shadow">No product data</div>;
  return (
    <div className="bg-white p-6 rounded shadow">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <ImageCarousel images={product.images || []} />
        </div>
        <div>
          <h2 className="text-2xl font-semibold leading-snug">
            {product.title || "Untitled"}
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            by{" "}
            <span className="font-medium text-gray-800">
              {product.seller || "Unknown"}
            </span>
          </p>
          <div className="mt-3 flex items-center gap-2">
            <div className="text-2xl text-[#B12704] font-semibold">
              {product.price != null ? `$${product.price}` : "N/A"}
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => {
              const v = Number(product.rating || 0);
              const filled = i + 1 <= Math.round(v);
              return (
                <span
                  key={i}
                  className={filled ? "text-yellow-500" : "text-gray-300"}
                >
                  ★
                </span>
              );
            })}
            <span className="text-sm text-gray-600 ml-2">
              {product.rating != null ? product.rating : "N/A"} out of 5
            </span>
          </div>
          <a
            className="text-blue-600 mt-4 inline-block hover:underline"
            href={product.url}
            target="_blank"
            rel="noreferrer"
          >
            Open product page
          </a>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailCard;
