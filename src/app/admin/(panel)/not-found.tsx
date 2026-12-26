import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel max-w-lg p-7">
      <h1 className="mb-3 text-4xl text-white">Not found</h1>
      <p className="mb-6">This record does not exist.</p>
      <Link className="btn btn-gold" href="/admin/customers">Back to customers</Link>
    </div>
  );
}
