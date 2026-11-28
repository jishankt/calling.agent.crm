import { useState, useEffect, useCallback } from 'react';

import { API_BASE_URL } from '../config';

export function useFormLayout(doctype) {
  const [layout, setLayout] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Default section grouping if the layout is completely empty/new
  const defaultGroupings = [
    { title: "Main Information", fields: [] },
    { title: "Contact Information", fields: [] },
    { title: "Organization Details", fields: [] },
    { title: "Additional Information", fields: [] }
  ];

  const fetchLayout = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // 1. Fetch Dynamic Base Schema from the backend
      const schemaRes = await fetch(`${API_BASE_URL}/system/schema/${doctype}`, { headers });
      if (!schemaRes.ok) throw new Error("Failed to fetch schema");
      const schemaData = await schemaRes.json();
      const baseFields = schemaData.fields;

      // 2. Fetch User Custom Fields from the CustomFields Table
      const customRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}`, { headers });
      let userCustomFields = [];
      if (customRes.ok) {
        userCustomFields = await customRes.json();
      }

      // Combine base fields and custom fields
      const allAvailableFields = [
        ...baseFields, 
        ...userCustomFields.map(cf => ({
          ...cf, 
          is_custom: true
        }))
      ];

      // 3. Fetch Saved Layout Config (from FormLayout table first, then legacy fallback)
      let savedLayout = null;
      try {
        const flRes = await fetch(`${API_BASE_URL}/form-layouts/${encodeURIComponent(doctype)}`, { headers });
        if (flRes.ok) {
          const flData = await flRes.json();
          if (flData) {
            savedLayout = typeof flData === "string" ? JSON.parse(flData) : flData;
          }
        }
      } catch {
        // Fallback
      }

      if (!savedLayout) {
        const layoutRes = await fetch(`${API_BASE_URL}/custom-fields/${encodeURIComponent(doctype)}_form_layout`, { headers });
        if (layoutRes.ok) {
          const layoutData = await layoutRes.json();
          const layoutRecord = Array.isArray(layoutData) ? layoutData.find(f => f.fieldname === `${doctype.toLowerCase()}_form_layout` || f.fieldname === `${doctype.toLowerCase().replace(/\s+/g, '_')}_form_layout`) : null;
          if (layoutRecord && layoutRecord.options) {
            try {
              savedLayout = JSON.parse(layoutRecord.options);
            } catch {
              console.error("Failed to parse saved layout JSON");
            }
          }
        }
      }

      // 4. Merge fields into the layout
      if (savedLayout) {
        const represented = new Set();
        
        // Update existing layout fields with latest properties from schema
        const updatedLayout = savedLayout.map(sec => {
          const secFields = sec.fields.map(f => {
            represented.add(f.fieldname);
            const foundSchema = allAvailableFields.find(db => db.fieldname === f.fieldname);
            if (foundSchema) {
              return { ...f, ...foundSchema, label: f.label || foundSchema.label };
            }
            return f;
          });
          return { ...sec, fields: secFields };
        });

        // Find fields that exist in the database but are NOT in the layout (New Gap Fields)
        const gapFields = allAvailableFields.filter(f => !represented.has(f.fieldname));
        if (gapFields.length > 0 && updatedLayout.length > 0) {
          // Push new fields into the first section
          updatedLayout[0].fields = [...updatedLayout[0].fields, ...gapFields];
        }
        
        setLayout(updatedLayout);
      } else {
        // First time loading - dump all base fields into the first section
        const initialLayout = [...defaultGroupings];
        initialLayout[0].fields = allAvailableFields;
        setLayout(initialLayout);
      }
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [doctype]);

  useEffect(() => {
    fetchLayout();
    const handleLayoutUpdated = (e) => {
      const targetDt = String(e.detail?.doctype || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const currentDt = String(doctype || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!targetDt || targetDt === currentDt) {
        fetchLayout();
      }
    };
    window.addEventListener('crm:layout_updated', handleLayoutUpdated);
    return () => window.removeEventListener('crm:layout_updated', handleLayoutUpdated);
  }, [fetchLayout, doctype]);

  const saveLayout = async (layoutToSave) => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      // 1. Post to ERPNext FormLayout API
      try {
        await fetch(`${API_BASE_URL}/form-layouts`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify({
            doctype: doctype,
            layout_json: JSON.stringify(layoutToSave)
          })
        });
      } catch {
        // Continue
      }

      const payload = {
        doctype: `${doctype}_form_layout`,
        section: "Layout",
        label: `${doctype} Form Layout`,
        fieldname: `${doctype.toLowerCase()}_form_layout`,
        fieldtype: "Text",
        options: JSON.stringify(layoutToSave)
      };

      // Check for existing record to PUT instead of POST
      const checkRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      let existingId = null;
      if (checkRes.ok) {
        const data = await checkRes.json();
        const existingRecord = data.find(f => f.fieldname === `${doctype.toLowerCase()}_form_layout`);
        if (existingRecord) existingId = existingRecord.id;
      }

      let res;
      if (existingId) {
        res = await fetch(`${API_BASE_URL}/custom-fields/${existingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_BASE_URL}/custom-fields`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify(payload)
        });
      }

      if (!res.ok) throw new Error("Failed to save layout");
      
      // Update local state immediately
      setLayout(layoutToSave);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  return { layout, loading, error, saveLayout, refreshLayout: fetchLayout };
}


