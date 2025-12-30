const isLocal =
  typeof window !== "undefined" &&
  window.location &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");
const baseURL = isLocal ? "" : process.env.REACT_APP_API_URL || "";

const client = {
  async post(path, body) {
    const url1 = `${baseURL}${path}`;
    try {
      const res = await fetch(url1, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body || {}),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        return { data };
      }
      const msg = (data && data.message) || "Request failed";
      throw new Error(msg);
    } catch (e) {
      const host =
        (typeof window !== "undefined" &&
          window.location &&
          window.location.hostname) ||
        "localhost";
      const url2 = `http://${host}:5000${path}`;
      try {
        const res2 = await fetch(url2, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body || {}),
        });
        const data2 = await res2.json().catch(() => ({}));
        if (!res2.ok) {
          const msg2 = (data2 && data2.message) || "Request failed";
          throw new Error(msg2);
        }
        return { data: data2 };
      } catch (_e2) {
        const url3 = `http://127.0.0.1:5000${path}`;
        try {
          const res3 = await fetch(url3, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body || {}),
          });
          const data3 = await res3.json().catch(() => ({}));
          if (!res3.ok) {
            const msg3 = (data3 && data3.message) || "Request failed";
            throw new Error(msg3);
          }
          return { data: data3 };
        } catch (_e3) {
          throw new Error("Unable to analyze link");
        }
      }
    }
  },
  async get(path) {
    const url1 = `${baseURL}${path}`;
    try {
      const res = await fetch(url1);
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        return { data };
      }
      const msg = (data && data.message) || "Request failed";
      throw new Error(msg);
    } catch (e) {
      const host =
        (typeof window !== "undefined" &&
          window.location &&
          window.location.hostname) ||
        "localhost";
      const url2 = `http://${host}:5000${path}`;
      try {
        const res2 = await fetch(url2);
        const data2 = await res2.json().catch(() => ({}));
        if (!res2.ok) {
          const msg2 = (data2 && data2.message) || "Request failed";
          throw new Error(msg2);
        }
        return { data: data2 };
      } catch (_e2) {
        const url3 = `http://127.0.0.1:5000${path}`;
        try {
          const res3 = await fetch(url3);
          const data3 = await res3.json().catch(() => ({}));
          if (!res3.ok) {
            const msg3 = (data3 && data3.message) || "Request failed";
            throw new Error(msg3);
          }
          return { data: data3 };
        } catch (_e3) {
          throw new Error("Request failed");
        }
      }
    }
  },
};

export default client;
