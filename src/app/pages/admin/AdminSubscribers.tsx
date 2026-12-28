
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Subscriber = {
  id: string;
  email: string;
  status: "pending" | "active" | "unsubscribed";
  subscribed_at: string;
  confirmed_at: string | null;
};

export default function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchSubscribers();
  }, []);

  async function fetchSubscribers() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setSubscribers((data ?? []) as Subscriber[]);
    }

    setLoading(false);
  }

  async function updateSubscriber(
    id: string,
    status: Subscriber["status"]
  ) {
    setUpdatingId(id);
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("newsletter_subscribers")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setMessage("Subscriber status updated successfully.");
      await fetchSubscribers();
    }

    setUpdatingId(null);
  }

  const filteredSubscribers = useMemo(() => {
    return subscribers.filter((subscriber) => {
      const matchesSearch = subscriber.email
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" || subscriber.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [subscribers, search, filter]);

  const total = subscribers.length;
  const active = subscribers.filter((s) => s.status === "active").length;
  const pending = subscribers.filter((s) => s.status === "pending").length;
  const unsubscribed = subscribers.filter(
    (s) => s.status === "unsubscribed"
  ).length;

  function statusStyle(status: Subscriber["status"]) {
    if (status === "active") return "bg-green-100 text-green-800";
    if (status === "pending") return "bg-amber-100 text-amber-800";
    return "bg-gray-100 text-gray-600";
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] px-5 py-10 text-[#20211f] md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
              Oracle of Wisdom
            </p>

            <h1 className="text-3xl font-semibold tracking-tight">
              Newsletter subscribers
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage and monitor your readership.
            </p>
          </div>

          <button
            onClick={fetchSubscribers}
            disabled={loading}
            className="border border-gray-300 px-5 py-3 text-sm font-medium transition hover:bg-white disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh list"}
          </button>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total subscribers", value: total },
            { label: "Active", value: active },
            { label: "Pending", value: pending },
            { label: "Unsubscribed", value: unsubscribed },
          ].map((item) => (
            <div
              key={item.label}
              className="border border-gray-200 bg-white p-5"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold">{item.value}</p>
            </div>
          ))}
        </div>

        <section className="border border-gray-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by email..."
              className="w-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black md:max-w-sm"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 bg-white px-4 py-3 text-sm outline-none"
            >
              <option value="all">All subscribers</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="unsubscribed">Unsubscribed</option>
            </select>
          </div>

          {message && (
            <p className="border-b border-gray-200 bg-green-50 px-5 py-3 text-sm text-green-700">
              {message}
            </p>
          )}

          {error && (
            <p className="border-b border-gray-200 bg-red-50 px-5 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading ? (
            <p className="p-10 text-center text-sm text-gray-500">
              Loading subscribers...
            </p>
          ) : error && subscribers.length === 0 ? (
            <p className="p-10 text-center text-sm text-gray-500">
              Unable to load subscribers. Check your admin access.
            </p>
          ) : filteredSubscribers.length === 0 ? (
            <p className="p-10 text-center text-sm text-gray-500">
              No subscribers found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Email address</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date subscribed</th>
                    <th className="px-5 py-4">Confirmed</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSubscribers.map((subscriber) => (
                    <tr
                      key={subscriber.id}
                      className="border-t border-gray-100"
                    >
                      <td className="px-5 py-4 font-medium">
                        {subscriber.email}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-3 py-1 text-xs font-medium capitalize ${statusStyle(
                            subscriber.status
                          )}`}
                        >
                          {subscriber.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {new Date(
                          subscriber.subscribed_at
                        ).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {subscriber.confirmed_at
                          ? new Date(
                              subscriber.confirmed_at
                            ).toLocaleDateString()
                          : "Not confirmed"}
                      </td>

                      <td className="px-5 py-4">
                        {subscriber.status === "pending" && (
                          <button
                            disabled={updatingId === subscriber.id}
                            onClick={() =>
                              updateSubscriber(subscriber.id, "active")
                            }
                            className="text-sm font-semibold text-green-700 hover:text-green-900 disabled:opacity-50"
                          >
                            {updatingId === subscriber.id
                              ? "Updating..."
                              : "Approve"}
                          </button>
                        )}

                        {subscriber.status === "active" && (
                          <button
                            disabled={updatingId === subscriber.id}
                            onClick={() =>
                              updateSubscriber(
                                subscriber.id,
                                "unsubscribed"
                              )
                            }
                            className="text-sm font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                          >
                            {updatingId === subscriber.id
                              ? "Updating..."
                              : "Unsubscribe"}
                          </button>
                        )}

                        {subscriber.status === "unsubscribed" && (
                          <button
                            disabled={updatingId === subscriber.id}
                            onClick={() =>
                              updateSubscriber(subscriber.id, "active")
                            }
                            className="text-sm font-semibold text-blue-700 hover:text-blue-900 disabled:opacity-50"
                          >
                            {updatingId === subscriber.id
                              ? "Updating..."
                              : "Reactivate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && (
            <div className="border-t border-gray-200 px-5 py-4 text-xs text-gray-500">
              Showing {filteredSubscribers.length} of {total} subscribers
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
