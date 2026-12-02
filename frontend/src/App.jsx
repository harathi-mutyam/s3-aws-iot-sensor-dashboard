
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "User"
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("Loading users...");
  const [loading, setLoading] = useState(false);

  async function loadUsers() {
    try {
      if (!API_URL) {
        setMessage("API is not configured yet. We will configure it in AWS later.");
        return;
      }

      const response = await fetch(`${API_URL}/users`);

      if (!response.ok) {
        throw new Error("Could not retrieve users");
      }

      const data = await response.json();
      setUsers(data);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!API_URL) {
      setMessage("API is not configured yet. We will configure it later.");
      return;
    }

    try {
      setLoading(true);

      const url = editingId
        ? `${API_URL}/users/${editingId}`
        : `${API_URL}/users`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        throw new Error("Unable to save user");
      }

      setForm({ name: "", email: "", role: "User" });
      setEditingId(null);
      setMessage(editingId ? "User updated successfully." : "User added successfully.");

      await loadUsers();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function editUser(user) {
    setForm({
      name: user.name,
      email: user.email,
      role: user.role
    });

    setEditingId(user.id);
    setMessage("Editing selected user.");
  }

  async function deleteUser(id) {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/users/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete user");
      }

      setMessage("User deleted successfully.");
      await loadUsers();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ name: "", email: "", role: "User" });
    setMessage("");
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>AWS User Management Dashboard</h1>
          <p>Manage your users in one place</p>
        </div>
      </header>

      <main className="container">
        <section className="card">
          <h2>{editingId ? "Edit User" : "Add New User"}</h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter user name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter email address"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="role">User Role</label>
            <select
              id="role"
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="User">User</option>
              <option value="Admin">Admin</option>
              <option value="Developer">Developer</option>
              <option value="Tester">Tester</option>
            </select>

            <div className="actions">
              <button type="submit" disabled={loading}>
                {loading
                  ? "Saving..."
                  : editingId
                    ? "Update User"
                    : "Add User"}
              </button>

              {editingId && (
                <button type="button" className="cancel" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card">
          <div className="table-heading">
            <h2>Users List</h2>
            <button type="button" onClick={loadUsers}>
              Refresh
            </button>
          </div>

          {message && <p className="message">{message}</p>}

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="4">No users available yet.</td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>
                        <button
                          type="button"
                          className="edit"
                          onClick={() => editUser(user)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => deleteUser(user.id)}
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
        </section>
      </main>
    </div>
  );
}

export default App;
