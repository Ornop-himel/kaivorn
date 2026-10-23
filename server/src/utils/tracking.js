// Canonical shipment steps, in order. Order status maps to how far along this list we are.
export const TRACKING_STEPS = [
  { label: "Order Placed", description: "Your order has been confirmed." },
  { label: "Packed", description: "Item(s) packed at KAIVORN warehouse." },
  { label: "Shipped", description: "Handed over to courier partner." },
  { label: "In Transit", description: "Package is on the way to your city hub." },
  { label: "Out for Delivery", description: "Rider is on the way with your package." },
  { label: "Delivered", description: "Package delivered to recipient." },
];

export const STATUS_TO_STEP_INDEX = {
  Processing: 0,
  Packed: 1,
  Shipped: 2,
  "In Transit": 3,
  "Out for Delivery": 4,
  Delivered: 5,
};

export function stepIndexForStatus(status) {
  return STATUS_TO_STEP_INDEX[status] ?? 0;
}
