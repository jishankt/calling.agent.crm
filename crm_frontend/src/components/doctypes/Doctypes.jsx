import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';

/**
 * Custom hook to fetch all DocTypes Dynamically from the backend.
 * It prevents hardcoding of DocTypes in frontend components.
 */
export const useDoctypes = () => {
    const [doctypes, setDoctypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDoctypes = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/system/doctypes`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (res.ok) {
                    const data = await res.json();
                    setDoctypes(data.doctypes);
                } else {
                    setError("Failed to fetch doctypes");
                }
            } catch (err) {
                console.error("Error fetching doctypes:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctypes();
    }, []);

    return { doctypes, loading, error };
};

