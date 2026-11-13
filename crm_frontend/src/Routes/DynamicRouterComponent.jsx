import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ComponentRegistry, FallbackComponent } from './ComponentRegistry';
import GenericList from '../components/Dynamic/GenericList';
import GenericForm from '../components/Dynamic/GenericForm';
import { DocTypeRoute } from '../components/PermissionGuard';

/**
 * DynamicRouterComponent intercepts Dynamic routes like /app/crm/lead
 * It looks up the requested DocType in ComponentRegistry and renders the mapped component.
 */
const DynamicRouterComponent = () => {
    const { moduleName, docType, id } = useParams();
    
    // Capitalize the docType parameter from URL (e.g. "lead" -> "Lead") to match the registry
    // To handle multi-word DocTypes like "SalesOrder", let's make the lookup case-insensitive against the registry keys.
    const requestedDocType = (docType || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    
    const navigate = useNavigate();

    // Find the actual key in ComponentRegistry that matches (case-insensitive)
    const registryKeys = Object.keys(ComponentRegistry);
    const matchedListKey = registryKeys.find(key => key.toLowerCase() === requestedDocType);
    const matchedFormKey = registryKeys.find(key => key.toLowerCase() === `${requestedDocType}form`);
    
    // If there is an ID in the URL, try to load the Form view, else load the List view
    const lookupKey = id ? matchedFormKey : matchedListKey;
    const ComponentToRender = ComponentRegistry[lookupKey];

    // For Fallback GenericList/Form, use a nice capitalized string
    const normalizedDocType = matchedListKey || (docType ? docType.charAt(0).toUpperCase() + docType.slice(1).toLowerCase() : '');

    let content = null;
    if (ComponentToRender) {
        content = <ComponentToRender moduleName={moduleName} docType={matchedListKey} docId={id} />;
    } else if (!id) {
        content = <GenericList moduleName={moduleName} doctype={normalizedDocType} />;
    } else {
        content = (
            <GenericForm 
                doctype={normalizedDocType} 
                docId={id}
                onSubmit={(data) => {
                    navigate(`/app/${moduleName}/${docType}`);
                }}
                onCancel={() => navigate(`/app/${moduleName}/${docType}`)}
            />
        );
    }

    return (
        <DocTypeRoute doctype={normalizedDocType} action="read">
            {content}
        </DocTypeRoute>
    );
};

export default DynamicRouterComponent;
