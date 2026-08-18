import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

export default function CartPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 mx-auto max-w-4xl w-full px-6 py-10">
        <h1
          className="text-3xl font-semibold mb-6"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Shopping Cart
        </h1>

        <CartDrawer />
      </main>

      <Footer />
    </div>
  );
}
