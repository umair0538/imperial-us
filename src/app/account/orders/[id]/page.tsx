import OrderDetailsView from "@/features/orders/components/OrderDetailsView";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderPage({ params }: Props) {
  const { id } = await params;

  return (
    <div className="mx-auto min-w-0 max-w-7xl lg:px-6">
      <OrderDetailsView orderId={id} />
    </div>
  );
}