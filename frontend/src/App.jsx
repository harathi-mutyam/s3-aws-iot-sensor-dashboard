import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function App() {

    const [users, setUsers] = useState([]);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("User");

    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // READ USERS FROM BACKEND
    async function loadUsers() {

        if (!API_URL) {
            setError("API URL is not configured.");
            return;
        }

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/users`
            );

            if (!response.ok) {
                throw new Error("Unable to load users.");
            }

            const data = await response.json();

            setUsers(data);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {

        loadUsers();

    }, []);

    // CREATE OR UPDATE USER
    async function saveUser(event) {

        event.preventDefault();

        setMessage("");
        setError("");

        if (!name.trim() || !email.trim()) {

            setError("Name and email are required.");
            return;

        }

        const userData = {
            name: name.trim(),
            email: email.trim(),
            role
        };

        const url = editingId
            ? `${API_URL}/users/${editingId}`
            : `${API_URL}/users`;

        const method = editingId
            ? "PUT"
            : "POST";

        try {

            setSaving(true);

            const response = await fetch(url, {

                method,

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(userData)

            });

            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.message || "Unable to save user."
                );

            }

            setName("");
            setEmail("");
            setRole("User");
            setEditingId(null);

            setMessage(
                editingId
                    ? "User updated successfully."
                    : "User created successfully."
            );

            await loadUsers();

        } catch (err) {

            setError(err.message);

        } finally {

            setSaving(false);

        }
    }

    // EDIT USER
    function editUser(user) {

        setEditingId(user.id);

        setName(user.name);
        setEmail(user.email);
        setRole(user.role);

        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // DELETE USER
    async function deleteUser(id) {

        const confirmed = window.confirm(
            "Are you sure you want to delete this user?"
        );

        if (!confirmed) {
            return;
        }

        try {

            setError("");
            setMessage("");

            const response = await fetch(
                `${API_URL}/users/${id}`,
                {
                    method: "DELETE"
                }
            );

            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.message || "Unable to delete user."
                );

            }

            setMessage("User deleted successfully.");

            await loadUsers();

        } catch (err) {

            setError(err.message);

        }
    }

    // CANCEL EDIT
    function cancelEdit() {

        setEditingId(null);

        setName("");
        setEmail("");
        setRole("User");

        setMessage("");
        setError("");
    }

    return (

        <div className="app">

            <header className="header">

                <h1>AWS User Management</h1>

                <p>
                    React + API Gateway + Lambda + Amazon S3
                </p>

            </header>

            <main className="container">

                {/* USER FORM */}

                <section className="card">

                    <h2>
                        {editingId
                            ? "Update User"
                            : "Add New User"}
                    </h2>

                    <form onSubmit={saveUser}>

                        <label>Name</label>

                        <input
                            type="text"
                            placeholder="Enter user name"
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                        />

                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter email address"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                        />

                        <label>Role</label>

                        <select
                            value={role}
                            onChange={(e) =>
                                setRole(e.target.value)
                            }
                        >

                            <option value="User">
                                User
                            </option>

                            <option value="Admin">
                                Admin
                            </option>

                        </select>

                        <div className="form-buttons">

                            <button
                                type="submit"
                                disabled={saving}
                            >

                                {saving
                                    ? "Saving..."
                                    : editingId
                                    ? "Update User"
                                    : "Add User"}

                            </button>

                            {editingId && (

                                <button
                                    type="button"
                                    className="cancel"
                                    onClick={cancelEdit}
                                >
                                    Cancel
                                </button>

                            )}

                        </div>

                    </form>

                    {message && (

                        <div className="success-message">
                            {message}
                        </div>

                    )}

                    {error && (

                        <div className="error-message">
                            {error}
                        </div>

                    )}

                </section>

                {/* USER TABLE */}

                <section className="card">

                    <div className="table-header">

                        <h2>Registered Users</h2>

                        <button
                            type="button"
                            onClick={loadUsers}
                        >
                            Refresh
                        </button>

                    </div>

                    {loading ? (

                        <p>Loading users...</p>

                    ) : users.length === 0 ? (

                        <p>No users available.</p>

                    ) : (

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

                                    {users.map((user) => (

                                        <tr key={user.id}>

                                            <td>{user.name}</td>

                                            <td>{user.email}</td>

                                            <td>{user.role}</td>

                                            <td>

                                                <button
                                                    type="button"
                                                    className="edit"
                                                    onClick={() =>
                                                        editUser(user)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete"
                                                    onClick={() =>
                                                        deleteUser(user.id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

            <footer>
                <p>
                    Powered by AWS Serverless Architecture
                </p>
            </footer>

        </div>

    );
}

export default App;
