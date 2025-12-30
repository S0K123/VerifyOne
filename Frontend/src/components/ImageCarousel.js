import React, { useState } from "react";

function ImageCarousel({ images }) {
  const [idx, setIdx] = useState(0);
  if (!images || images.length === 0)
    return <div className="bg-gray-50 h-64 rounded" />;
  const next = () => setIdx((i) => (i + 1) % images.length);
  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);
  return (
    <div className="relative">
      <div className="w-full h-80 flex items-center justify-center bg-white border rounded">
        <img
          src={images[idx]}
          alt="product"
          className="max-h-72 object-contain"
        />
      </div>
      <button
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 border rounded-full w-9 h-9 flex items-center justify-center shadow"
        onClick={prev}
      >
        ‹
      </button>
      <button
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 border rounded-full w-9 h-9 flex items-center justify-center shadow"
        onClick={next}
      >
        ›
      </button>
      <div className="mt-2 text-center text-xs text-gray-600">
        {idx + 1}/{images.length}
      </div>
    </div>
  );
}

export default ImageCarousel;
