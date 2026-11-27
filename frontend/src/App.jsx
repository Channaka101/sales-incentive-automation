import { useEffect, useState } from "react";
import { getSlabs, createSlab, updateSlab, deleteSlab } from "./services/slabApi";

const emptyForm = {
  Slab_level: "",
  Upper_range: "",
  Status: "Active",
  created_user: "admin",
};

export default function App() {
  const [slabs, setSlabs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load / Refresh records (GET)
  const fetchSlabs = async () => {
    try {
      const res = await getSlabs();
      setSlabs(res.data);
    } catch (err) {
      setError(err.message || "Failed to load records from Django API.");
    }
  };

  useEffect(() => {
    fetchSlabs();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const validateForm = () => {
    if (!form.Slab_level.trim()) {
      return "Please enter a Slab Level.";
    }
    const rangeNum = Number(form.Upper_range);
    if (form.Upper_range === "" || Number.isNaN(rangeNum) || rangeNum <= 0) {
      return "Upper Range must be a valid number greater than 0.";
    }
    if (!["Active", "Inactive"].includes(form.Status)) {
      return "Status must be Active or Inactive.";
    }
    if (!form.created_user.trim()) {
      return "Please enter Created User.";
    }
    return null;
  };

  // Add or Update (POST / PUT) + Auto Refresh
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      Slab_level: form.Slab_level.trim(),
      Upper_range: Number(form.Upper_range),
      Status: form.Status,
      created_user: form.created_user.trim(),
    };

    try {
      setLoading(true);
      if (editingId) {
        await updateSlab(editingId, payload);
        setMessage(`Slab Level (ID: ${editingId}) updated successfully!`);
      } else {
        await createSlab(payload);
        setMessage("New Slab Level record added successfully!");
      }
      setForm(emptyForm);
      setEditingId(null);
      await fetchSlabs();
    } catch (err) {
      const errData = err.response?.data;
      const backendMsg = errData
        ? Object.entries(errData)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
            .join(" | ")
        : err.message || "Failed to save record.";
      setError(backendMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setMessage("");
    setError("");
    setEditingId(item.id);
    setForm({
      Slab_level: item.Slab_level,
      Upper_range: item.Upper_range,
      Status: item.Status,
      created_user: item.created_user || "admin",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  // Delete (DELETE) + Auto Refresh
  const handleDelete = async (id) => {
    setMessage("");
    setError("");

    try {
      setLoading(true);
      await deleteSlab(id);
      setMessage(`Slab Level (ID: ${id}) deleted successfully!`);
      if (editingId === id) {
        handleCancelEdit();
      }
      await fetchSlabs();
    } catch (err) {
      setError(err.message || "Failed to delete record.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>Slab Level Management</h1>
        <p style={styles.subtitle}>Sales Incentive Automation System</p>

        {message && (
          <div style={styles.successBox} role="alert">
            ✅ {message}
          </div>
        )}
        {error && (
          <div style={styles.errorBox} role="alert">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.card} noValidate>
          <h2 style={styles.cardTitle}>
            {editingId ? `Edit Slab Level (ID: ${editingId})` : "Add New Slab Level"}
          </h2>

          <div style={styles.grid}>
            <div style={styles.field}>
              <label style={styles.label}>Slab Level *</label>
              <input
                type="text"
                name="Slab_level"
                placeholder="Slab Level"
                value={form.Slab_level}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Upper Range *</label>
              <input
                type="number"
                name="Upper_range"
                placeholder="ex: 100000"
                value={form.Upper_range}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Status *</label>
              <select
                name="Status"
                value={form.Status}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Created User *</label>
              <input
                type="text"
                name="created_user"
                placeholder="ex: admin"
                value={form.created_user}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.btnRow}>
            <button type="submit" disabled={loading} style={styles.primaryBtn}>
              {loading
                ? "Processing..."
                : editingId
                ? "Update Slab"
                : "Add Slab"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={loading}
                style={styles.secondaryBtn}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Slab Levels Table</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Slab Level</th>
                  <th style={styles.th}>Upper Range</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Created At</th>
                  <th style={styles.th}>Created User</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {slabs.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={styles.emptyTd}>
                      No records found. Add a new slab level using the form above.
                    </td>
                  </tr>
                ) : (
                  slabs.map((row) => (
                    <tr key={row.id}>
                      <td style={styles.td}>{row.id}</td>
                      <td style={styles.td}>{row.Slab_level}</td>
                      <td style={styles.td}>{row.Upper_range}</td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            backgroundColor:
                              row.Status === "Active" ? "#dcfce7" : "#fee2e2",
                            color: row.Status === "Active" ? "#166534" : "#991b1b",
                          }}
                        >
                          {row.Status}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {row.created_at
                          ? new Date(row.created_at).toLocaleString()
                          : "-"}
                      </td>
                      <td style={styles.td}>{row.created_user}</td>
                      <td style={styles.td}>
                        <button
                          onClick={() => handleEdit(row)}
                          disabled={loading}
                          style={styles.editBtn}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(row.id)}
                          disabled={loading}
                          style={styles.deleteBtn}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f1f5f9",
    padding: "32px 16px",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  container: {
    maxWidth: "1000px",
    margin: "0 auto",
  },
  title: {
    margin: 0,
    fontSize: "28px",
    color: "#0f172a",
  },
  subtitle: {
    margin: "4px 0 20px",
    color: "#475569",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "20px",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
  },
  cardTitle: {
    marginTop: 0,
    marginBottom: "16px",
    fontSize: "18px",
    color: "#1e293b",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#334155",
  },
  input: {
    padding: "9px 12px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
  },
  btnRow: {
    marginTop: "16px",
    display: "flex",
    gap: "10px",
  },
  primaryBtn: {
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "10px 18px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
  },
  secondaryBtn: {
    backgroundColor: "#e2e8f0",
    color: "#1e293b",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "14px",
  },
  th: {
    textAlign: "left",
    padding: "10px 12px",
    borderBottom: "2px solid #e2e8f0",
    color: "#334155",
    backgroundColor: "#f8fafc",
  },
  td: {
    padding: "10px 12px",
    borderBottom: "1px solid #e2e8f0",
    color: "#1e293b",
  },
  emptyTd: {
    textAlign: "center",
    padding: "20px",
    color: "#64748b",
  },
  badge: {
    padding: "3px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600",
  },
  editBtn: {
    backgroundColor: "#f59e0b",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
    marginRight: "6px",
  },
  deleteBtn: {
    backgroundColor: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  successBox: {
    backgroundColor: "#dcfce7",
    color: "#166534",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "16px",
    fontWeight: "500",
  },
  errorBox: {
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "16px",
    fontWeight: "500",
  },
};