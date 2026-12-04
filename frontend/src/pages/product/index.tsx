import { useEffect, useState } from "react";
import Head from "next/head";
import { toast } from "react-toastify";
import {
  checkDeleteAvailability,
  getApiErrorMessage,
  isApiConflict,
} from "@/lib/api";
import withAuth from "../../components/withAuth";
import apiService from "../../services/api";
import DeleteModal from "../../components/DeleteModal";
import { useDebounce } from "../../hook/useDebounce";
import PageHeader from "./(component)/PageHeader";
import FilterSection from "./(component)/FilterSection";
import ProductList, { ProductItem } from "./(component)/ProductList";
import CreateProductDrawer from "./(component)/CreateProductDrawer";
import EditProductDrawer from "./(component)/EditProductDrawer";
import ViewProductDrawer from "./(component)/ViewProductDrawer";
import Pagination from "@/components/ui/Pagination";

const ProductPage = () => {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ProductItem | null>(null);
  const [viewTarget, setViewTarget] = useState<ProductItem | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 400);

  const getProducts = async () => {
    try {
      setLoading(true);
      const res = await apiService.getAllProducts({
        page,
        limit,
        query: debouncedQuery || undefined,
      });
      setProducts(res?.data?.data || []);
      setTotal(res?.data?.meta?.total || 0);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, [page, limit, debouncedQuery]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleProductCreated = () => {
    setCreateOpen(false);
    if (page === 1) {
      getProducts();
    } else {
      setPage(1);
    }
  };

  const handleProductUpdated = () => {
    setEditTarget(null);
    getProducts();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await apiService.deleteProduct(deleteTarget.id);
      setProducts(products.filter((p) => p.id !== deleteTarget.id));
      setTotal((prev) => Math.max(prev - 1, 0));
      toast.success("Product deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      if (!isApiConflict(error)) console.error("Error deleting product:", error);
      toast.error(getApiErrorMessage(error, "Failed to delete product"));
    } finally {
      setDeleting(false);
    }
  };

  const requestDelete = async (target: NonNullable<typeof deleteTarget>) => {
    try {
      const result = await checkDeleteAvailability("product", target.id);
      if (!result.canDelete) {
        toast.error(result.message);
        return;
      }
      setDeleteTarget(target);
    } catch (error) {
      console.error("Error checking product delete availability:", error);
      toast.error(getApiErrorMessage(error, "Failed to verify product usage"));
    }
  };

  const handleViewEdit = (product: ProductItem) => {
    setViewTarget(null);
    setEditTarget(product);
  };

  return (
    <>
      <Head>
        <title>Products | Pratik Transport</title>
        <meta name="description" content="Product list" />
      </Head>

      <main className="flex-1 min-h-screen bg-[#F2F5F9] px-2 py-6 sm:px-6 sm:py-10 md:px-8 md:py-12 text-[#17222E]">
        <div className="mx-auto flex flex-col gap-7">
          <PageHeader total={total} onAddProduct={() => setCreateOpen(true)} />

          <div className="bg-white border border-[#D5DDE6] rounded-md overflow-hidden shadow-[0_1px_2px_rgba(15,42,71,0.06),0_8px_24px_rgba(15,42,71,0.05)]">
            <FilterSection
              title="Product list"
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
            />

            <ProductList
              products={products}
              loading={loading}
              onView={setViewTarget}
              onEdit={setEditTarget}
              onDelete={requestDelete}
            />

            <Pagination
              currentPage={page}
              total={total}
              perPage={limit}
              onPageChange={setPage}
            />
          </div>
        </div>
      </main>

      <CreateProductDrawer
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleProductCreated}
      />

      <EditProductDrawer
        product={editTarget}
        onClose={() => setEditTarget(null)}
        onUpdated={handleProductUpdated}
      />

      <ViewProductDrawer
        product={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={handleViewEdit}
      />

      <DeleteModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
      />
    </>
  );
};

export default withAuth(ProductPage);
