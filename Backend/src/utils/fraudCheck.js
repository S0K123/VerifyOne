export default function FraudCheck(data) {
  let score = 0;

  if (!data.address) score += 40;
  if (!data.phone) score += 30;
  if (data.amount > 5000) score += 50;

  return {
    score,
    status: score > 60 ? "suspicious" : "clean",
  };
}
