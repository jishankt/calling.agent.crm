import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';
import { setDoctypeAliases } from '../../utils/doctypeAliases';

/**
 * Custom hook to fetch all DocTypes Dynamically from the backend.
 * It prevents hardcoding of DocTypes in frontend components.
 */
export const useDoctypes = ({ excludeChild = false } = {}) => {
    const [doctypes, setDoctypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDoctypes = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const query = excludeChild ? "?exclude_child=true" : "";
            const res = await fetch(`${API_BASE_URL}/system/doctypes${query}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (res.ok) {
                const data = await res.json();
                setDoctypes(data.doctypes);
                if (data.aliases) {
                    setDoctypeAliases(data.aliases);
                }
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

    useEffect(() => {
        fetchDoctypes();
    }, []);

    return { doctypes, loading, error, refetch: fetchDoctypes };
};

