import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, Users, DollarSign, Target, Settings, ChevronRight, ChevronDown, Menu, X, Info, UserPlus, ExternalLink, Search, Moon, Sun, FileText, ShoppingCart, Receipt, Truck, Warehouse as WarehouseIcon, Ruler, Package, CreditCard, Undo2, Landmark, Headphones, LifeBuoy, Briefcase, UserCircle, Banknote } from 'lucide-react';

const getDocsContent = (setInfoDocModal) => ({
  introduction: {
    title: 'Introduction',
    icon: <BookOpen size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Introduction</h1>

        <div className="content-with-toc">
          <div className="main-text">
            <h2 id="what-is-crm">What is KyleCRM?</h2>
            <p>KyleCRM is business management software that helps companies stay on top of their operations, whether it's tracking leads, managing customers, handling sales, or keeping your data organized. Think of it as the central nervous system for your business, bringing everything together in one place.</p>

            <p>Most CRMs are clunky, expensive, and a headache to customize. KyleCRM is different. It is built to be flexible. You get the power of an enterprise system without the usual complications.</p>

            <div className="image-container">
              <img src="/dashboard.png" alt="KyleCRM Dashboard" className="screenshot-img" />
            </div>

            <h2 id="why-crm">Why KyleCRM?</h2>
            <p>Because running a business is already hard enough. Your CRM should not make it harder.</p>
            <p>With KyleCRM, you get a complete set of tools for all your business needs, built in and ready to use. With KyleCRM, you get:</p>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>A complete suite of tools:</strong> From Leads to Customers to Orders, everything you need is built-in.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Secure and scalable:</strong> Own your data and have the freedom to manage your business efficiently.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Easy to use:</strong> A clean, modern interface that doesn't feel like it was built in the '90s.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Cost-effective:</strong> Just powerful software that works, without sky-high licensing fees.</li>
            </ol>
            <p>Whether you are a small business or a growing enterprise, KyleCRM helps you stay organized, automate the boring stuff, and focus on what really matters - running your business.</p>

            <h2 id="key-features">Key features</h2>
            <p>KyleCRM will help you:</p>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Keep track of the sales pipeline and active deals.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Track all quotes and sales orders.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Know what opportunities are available and their status.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Identify and track your key performance indicators (KPIs).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Manage sales team performance.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Assign tasks and follow up on them.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Maintain a database of all your customers, leads, and contacts.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Prepare professional quotations.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Analyze data and view metrics using Reports.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Schedule and track follow-ups and meetings using Calendar.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Manage user roles and permissions securely.</li>
            </ol>
            <p>And a ton more</p>

            <h2 id="under-the-hood">Under the Hood</h2>
            <ul className="styled-list">
              <li><a href="#" style={{ color: '#0f172a', fontWeight: '500', textDecoration: 'underline' }}>React & Vite</a>: A modern, lightning-fast frontend framework that provides a robust foundation for building interactive web applications.</li>
              <li><a href="#" style={{ color: '#0f172a', fontWeight: '500', textDecoration: 'underline' }}>FastAPI</a>: A high performance, scalable backend framework for building reliable REST APIs.</li>
            </ul>

          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#what-is-crm">What is KyleCRM?</a></li>
              <li><a href="#why-crm">Why KyleCRM?</a></li>
              <li><a href="#key-features">Key features</a></li>
              <li><a href="#under-the-hood">Under the Hood</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  leads: {
    title: 'Leads Management',
    icon: <UserPlus size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Leads Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Leads module is your central hub for managing potential customers who have shown interest but haven't yet transacted with your business. Here is a complete guide to mastering the Leads Management module.</p>

            <h2 id="lead-field-breakdown">Complete Field Breakdown</h2>
            <p>When you add or edit a Lead, you are presented with a detailed form. Here is exactly what every field means:</p>

            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Main Information</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Series:</strong> Auto-generated ID series for the lead (e.g., CRM-LEAD-.YYYY.-). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>First, Middle, Last Name:</strong> The full name of the lead contact person. <em>(First Name Mandatory)</em></li>
                  <li><strong>Salutation & Gender:</strong> Title (Mr, Miss) and Gender (Male, Female). Selecting Gender automatically updates Salutation.</li>
                  <li><strong>Job Title:</strong> The contact's designation within their company.</li>
                  <li><strong>Lead Owner <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Lead Owner Details', value: 'john.doe@example.com', record: { name: 'John Doe', role: 'Sales Executive', phone: '+1 234 567 890' } })} /> :</strong> The specific Sales Person or User assigned to manage this lead.</li>
                  <li><strong>Status:</strong> Tracks the lifecycle of the lead. <em style={{ color: '#ef4444' }}>(Mandatory)</em><br /><span style={{ color: '#64748b', fontSize: '13px' }}>Options: Lead, Open, Replied, Opportunity, Quotation, Lost Quotation, Interested, Converted, Do Not Contact</span></li>
                  <li><strong>Lead Category & Type:</strong> Category (Individual, Corporate) and Type (Client, Channel Partner, Consultant).</li>
                  <li><strong>Request Type & Source:</strong> What they asked for (Product Enquiry, etc.) and where they came from (e.g. Ad, Referral).</li>
                  <li><strong>Date & Next Follow-Up:</strong> Date of lead creation and the scheduled date for the next follow-up.</li>
                  <li><strong>Estimated Value:</strong> The potential monetary value this lead could bring.</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Organization</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Organization Name:</strong> The name of the lead's company or business.</li>
                  <li><strong>Annual Revenue & Currency:</strong> The yearly revenue of their company and their preferred currency (e.g., USD, INR).</li>
                  <li><strong>Territory <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Territory Details', value: 'North America', record: { region: 'NA', manager: 'Sarah Smith', code: 'NA-01' } })} /> :</strong> The geographical territory this lead belongs to.</li>
                  <li><strong>Industry <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Industry Details', value: 'Technology', record: { sector: 'IT Services', category: 'Software' } })} /> :</strong> The specific industry sector they operate in.</li>
                  <li><strong>No of Employees:</strong> Company size (e.g., 1-10, 51-200, 1000+).</li>
                  <li><strong>Market Segment:</strong> Specific market segment they target (e.g., Enterprise, SMB).</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Address & Location</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Address Details:</strong> Address Line 1, Line 2, and Landmark for physical location.</li>
                  <li><strong>City, State & Country:</strong> Geographic location. Selecting UAE changes State to Emirate. Includes Postal Code.</li>
                  <li><strong>Address Type:</strong> Categorizes the address (e.g., Office, Home, Billing).</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>4. Contact Information</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Primary Contact:</strong> Preferred communication method (Email, Mobile No, Phone, WhatsApp).</li>
                  <li><strong>Phone & Mobile:</strong> Mobile No, Landline Phone, and Phone Extension.</li>
                  <li><strong>Email & WhatsApp:</strong> Email address and WhatsApp number for direct messaging.</li>
                  <li><strong>Website:</strong> The lead's company website URL.</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>5. Qualification & Settings</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Qualification Details:</strong> Qualification Status (e.g., Qualified, Unqualified), Qualified By (User), and Qualified On (Date).</li>
                  <li><strong>Campaign Name <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Campaign Details', value: 'Summer 2024 Promo', record: { status: 'Active', budget: '$5000', startDate: '2024-06-01' } })} /> :</strong> The marketing campaign that brought in this lead.</li>
                  <li><strong>System Checkboxes:</strong> Settings to mark if the lead is Disabled, has Unsubscribed from emails, or is a Blog Subscriber.</li>
                </ul>
              </div>
            </div>

            <h2 id="lead-workflows">Step-by-Step Workflows</h2>

            <h3>1. Creating a New Lead</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>From the left sidebar menu, click on <strong>Leads</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click the <strong>+ Add Lead</strong> button at the top right of the screen.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate through the tabs (Details, Address, Contact) in the form overlay.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Fill out the required information (like First Name, Last Name, and Status).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong> to store the Lead in the database.</li>
            </ol>

            <h3>2. Using Advanced Search & Filters</h3>
            <p>To find a specific Lead quickly, you can use the uniform Filter Bar at the top of the Leads list:</p>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Quick Filters:</strong> Search instantly by typing in the <em>ID</em>, <em>Name</em>, or <em>Organization</em> pill inputs.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Status Dropdown:</strong> Instantly filter the list to show only leads in a specific stage (e.g., 'Open' or 'Opportunity').</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Sort Options:</strong> Reorder the list by <em>Last Updated On</em>, <em>Name</em>, <em>Status</em>, or <em>Job Title</em>.</li>
            </ul>

            <h3>3. Converting a Lead</h3>
            <p>When a Lead is ready to do business, you should update their Status to <strong>Converted</strong>. Depending on your business flow, this typically triggers the creation of a formal <em>Customer</em> record and potentially an <em>Opportunity</em> or <em>Quotation</em>.</p>

            <h2 id="lead-business-logic">Business Logic & Rules</h2>
            <div className="premium-card" style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #099268', marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0', color: '#0f172a' }}>Role Permissions & Data Security</h4>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', lineHeight: '1.6' }}>
                <li style={{ marginBottom: '8px' }}><strong>Deletion Rules:</strong> Only users with <strong>Admin</strong> or <strong>Super Admin</strong> roles can delete a lead. This prevents accidental data loss from regular sales staff.</li>
                <li style={{ marginBottom: '8px' }}><strong>Viewing Rights:</strong> Standard users might only see leads assigned directly to them, while Admins have a global view of all leads across the organization.</li>
                <li><strong>Workspace Separation:</strong> Super Admins can see an additional "Workspace" column, allowing them to manage leads across different company schemas.</li>
              </ul>
            </div>

          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#lead-field-breakdown">Field Breakdown</a></li>
              <li><a href="#lead-workflows">Workflows</a></li>
              <li><a href="#lead-business-logic">Business Logic & Rules</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  opportunities: {
    title: 'Opportunities Management',
    icon: <Target size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Opportunities Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Opportunities module helps your sales team track qualified leads and existing customers who have shown a clear interest in purchasing your products or services. It allows you to monitor the sales pipeline and forecast potential revenue.</p>

            <div className="premium-card" style={{ borderLeft: '4px solid #099268', marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>What is an Opportunity?</h4>
              <p style={{ margin: 0, lineHeight: '1.6' }}>While a <strong>Lead</strong> is an unqualified contact, an <strong>Opportunity</strong> is a deal in progress. You've verified they have the budget, authority, and need, and now you are actively working to close the sale.</p>
            </div>

            <h2 id="opp-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of every field in the Opportunity form, sourced directly from the database schema.</p>

            {/* Section 1 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>1. Opportunity Details</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Series</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Auto-generated Opportunity ID series (e.g., CRM-OPP-.YYYY.-). Used for tracking and referencing the record.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Opportunity From</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Source of this opportunity — either a Lead or a Customer.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Lead / Customer Name
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Lead / Customer Name', value: 'Acme Corporation', record: { type: 'Lead', name: 'Acme Corporation', status: 'Opportunity', owner: 'John Doe' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The linked Lead or Customer record this opportunity belongs to. Clicking the icon shows the linked record details.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Title</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>A short, descriptive name for the deal (e.g., "Bulk Software License - Acme Corp").</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Company</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The company or organization associated with this opportunity.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Status</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Lifecycle state of the opportunity. Options: Open, Won, Lost, Paused.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Default: Open</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Opportunity Date</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The date on which this opportunity was formally created or identified.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 2 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>2. Deal Information</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Sales Stage</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Current phase of the deal. Options: Prospecting, Qualification, Proposal, Negotiation, Closed Won, Closed Lost.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Probability (%)</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Estimated likelihood (0–100%) of winning this deal. Defaults to 50%.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Default: 50%</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Deal Value (Amount)</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The expected monetary value of this opportunity. Used for revenue forecasting.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Currency</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Currency for the deal value (e.g., INR, USD, AED). Defaults to INR.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Default: INR</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Expected Closing Date</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The projected date by which this deal will be closed (won or lost).</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Territory
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Territory Details', value: 'South India', record: { region: 'South India', manager: 'Arjun Kumar', code: 'SI-01', countries: 'India' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Geographical territory this opportunity falls under (e.g., South India, UAE). Click the icon to see territory details.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 3 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>3. Source & Assignment</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Lead Source
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Lead Source Details', value: 'Advertisement', record: { source: 'Advertisement', category: 'Digital Marketing', platform: 'Google Ads', created: '2024-01-01' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The channel through which this opportunity was identified (e.g., Advertisement, Referral, Cold Call). Click to see source details.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Opportunity Type
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Opportunity Type Details', value: 'Sales', record: { type: 'Sales', description: 'New product or service sale', category: 'Revenue Generating' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Category of the deal (e.g., Sales, Maintenance, Support, Renewal). Click to see type details.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Opportunity Owner
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Opportunity Owner Details', value: 'sarah.jones@company.com', record: { name: 'Sarah Jones', role: 'Senior Sales Executive', phone: '+91 98765 43210', team: 'Enterprise Sales' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The primary sales user responsible for managing and closing this deal. Click to view the user profile.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Assigned To
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Assigned To Details', value: 'rahul.sharma@company.com', record: { name: 'Rahul Sharma', role: 'Sales Executive', phone: '+91 87654 32109', team: 'SMB Sales' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>An additional team member or agent assigned to assist with this opportunity. Click to view the user profile.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 4 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>4. Contact Information</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Contact Person', 'Name of the primary contact person at the customer\'s organization.', 'Optional'],
                    ['Job Title', 'The contact person\'s designation or role within their company.', 'Optional'],
                    ['Contact Email', 'Email address of the contact person for correspondence.', 'Optional'],
                    ['Contact Phone', 'Primary phone number with country code for the contact person.', 'Optional'],
                    ['Primary Contact Number', 'A secondary or direct-dial contact number.', 'Optional'],
                    ['Alternative Number', 'An alternate phone number (e.g., office landline or another mobile).', 'Optional'],
                    ['WhatsApp', 'WhatsApp number for quick messaging with the contact.', 'Optional'],
                  ].map(([field, desc, req]) => (
                    <tr key={field} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 5 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>5. Organization Details</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Industry', 'The industry sector the customer\'s company belongs to (e.g., Technology, Healthcare, Retail).', 'Optional'],
                    ['No. of Employees', 'Approximate company size, used to qualify the deal (e.g., 1-10, 51-200, 1000+).', 'Optional'],
                    ['Annual Revenue', 'Estimated annual revenue of the customer\'s company, used for deal sizing.', 'Optional'],
                    ['Market Segment', 'The market category the customer belongs to (e.g., Enterprise, SMB, Startup).', 'Optional'],
                    ['Website', 'The customer\'s company website URL.', 'Optional'],
                    ['City', 'City of the customer\'s main office or billing address.', 'Optional'],
                    ['State / Province', 'State or province of the customer\'s address.', 'Optional'],
                    ['Country', 'Country of the customer\'s organization.', 'Optional'],
                  ].map(([field, desc, req]) => (
                    <tr key={field} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 6 */}
            <div className="premium-card" style={{ marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>6. Additional Information</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Print Language', 'The language used when printing or exporting opportunity documents (e.g., English, Arabic).', 'Optional'],
                    ['Tags', 'Comma-separated labels to categorize and filter this opportunity (e.g., "high-value, q4-target").', 'Optional'],
                    ['Items / Products', 'Line items (products or services) associated with this opportunity, each with Quantity, Rate, and Amount.', 'Optional'],
                    ['Address', 'Linked physical address for this opportunity (managed via the Address module).', 'Optional'],
                  ].map(([field, desc, req]) => (
                    <tr key={field} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="opp-workflows">Step-by-Step Workflows</h2>

            <h3>1. Creating an Opportunity</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to the <strong>Opportunities</strong> module from the main sidebar.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click the <strong>+ Add Opportunity</strong> button at the top right.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select <strong>Opportunity From</strong> (Lead or Customer) and link the record.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Fill in the <strong>Title</strong>, <strong>Sales Stage</strong>, and <strong>Expected Closing Date</strong> (mandatory fields).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Add contact details, deal value, and any product line items as needed.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong> to add the opportunity to the pipeline.</li>
            </ol>

            <h3>2. Updating the Sales Stage</h3>
            <p>As you progress through negotiations, update the <strong>Sales Stage</strong> to reflect the current status. The pipeline view updates in real-time, giving management an accurate revenue forecast.</p>

            <h2 id="opp-business-logic">Business Logic & Rules</h2>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Auto-Probability:</strong> The system updates the Probability (%) automatically based on the selected Sales Stage (e.g., Negotiation → 80%).</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Closing Date is Mandatory:</strong> Every opportunity must have an expected closing date — this is required by the database schema.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Lead Conversion:</strong> When a Lead is marked as "Converted", an Opportunity can be automatically generated with pre-filled fields from the lead.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Item Table:</strong> Each opportunity can have multiple product/service line items. The system tracks Item Code, Description, Qty, Rate, and auto-calculates Amount.</li>
              <li style={{ paddingLeft: '8px' }}><strong>Address Linking:</strong> Addresses are managed separately and linked via the Address module — they are not stored directly on the opportunity record.</li>
            </ul>
          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#opp-field-breakdown">Field Breakdown</a></li>
              <li><a href="#opp-workflows">Workflows</a></li>
              <li><a href="#opp-business-logic">Business Logic & Rules</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  quotations: {
    title: 'Quotations Management',
    icon: <FileText size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Quotations Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Quotations module allows you to create, manage, and send formal price estimates to your prospects and customers. A well-crafted quotation is the final step in converting an opportunity into a confirmed sale.</p>

            <div className="premium-card" style={{ borderLeft: '4px solid #099268', marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>What is a Quotation?</h4>
              <p style={{ margin: 0, lineHeight: '1.6' }}>A <strong>Quotation</strong> is a formal document provided to a buyer offering goods or services at a stated price, under specified conditions. Once accepted, it typically becomes a Sales Order.</p>
            </div>

            <h2 id="quotation-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of every field in the Quotation form, sourced directly from the database schema.</p>

            {/* Section 1 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>1. Header Information</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Series', 'Auto-generated ID series for the quotation.', '✅ Mandatory'],
                    ['Date', 'The date the quotation is generated.', '✅ Mandatory'],
                    ['Valid Till', 'The expiration date of the pricing offer.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Quotation To <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Quotation To Details', value: 'Customer', record: { type: 'Customer', related_table: 'Customers' } })} /></span>, 'Whether this quotation is for a Lead or a Customer.', '✅ Mandatory'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Customer / Lead Name <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Details', value: 'Acme Corp', record: { name: 'Acme Corp', industry: 'Manufacturing', territory: 'North America', status: 'Active' } })} /></span>, 'The linked Customer or Lead record.', '✅ Mandatory'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Opportunity <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Opportunity Details', value: 'Software Upgrade 2024', record: { title: 'Software Upgrade 2024', amount: '$50,000', stage: 'Negotiation', closing_date: '2024-12-31' } })} /></span>, 'The associated Opportunity, if this quotation was created from one.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Order Type <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Order Type Details', value: 'Sales', record: { type: 'Sales', description: 'Standard product sale' } })} /></span>, 'The type of order (e.g., Sales, Maintenance).', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 2 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>2. Pricing & Currency</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Currency', 'The currency used for pricing (e.g., INR, USD).', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Price List <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Price List Details', value: 'Standard Retail 2024', record: { name: 'Standard Retail 2024', currency: 'USD', active: 'Yes', valid_from: '2024-01-01' } })} /></span>, 'The selected price list that determines item rates.', 'Optional'],
                    ['Exchange Rate', 'The conversion rate if dealing in a foreign currency.', 'Default: 1.0'],
                    ['Ignore Pricing Rule', 'If checked, ignores automated discounts or pricing rules.', 'Default: No'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 3 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>3. Financials & Taxes</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Total Qty', 'Sum of all item quantities.', 'Auto-calculated'],
                    ['Net Total', 'Total item amount before taxes.', 'Auto-calculated'],
                    ['Total Taxes', 'Total tax amount calculated via Tax Template.', 'Auto-calculated'],
                    ['Grand Total', 'Final amount including taxes.', 'Auto-calculated'],
                    ['In Words', 'The Grand Total converted to words.', 'Auto-calculated'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Tax Category / Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Tax Template Details', value: 'Standard GST 18%', record: { name: 'Standard GST 18%', tax_type: 'GST', rate: '18%', applies_to: 'All Products' } })} /></span>, 'Determines the applicable tax rates.', 'Optional'],
                    ['Disable Rounded Total', 'If checked, prevents rounding off the Grand Total.', 'Default: No'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 4 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>4. Terms & Additional Info</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Payment Terms Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Payment Terms Details', value: '50% Advance, 50% on Delivery', record: { name: '50-50 Split', type: 'Milestone', advance_required: '50%', balance_due: 'On Delivery' } })} /></span>, 'Template outlining the payment schedule.', 'Optional'],
                    ['Terms & Conditions', 'The specific terms and conditions text for this quote.', 'Optional'],
                    ['Incoterm', 'International Commercial Terms (e.g., FOB, CIF).', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Shipping Rule <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Shipping Rule Details', value: 'Free Shipping > $1000', record: { name: 'Free over 1k', min_amount: '$1000', cost: '$0', standard_cost: '$50' } })} /></span>, 'Rules applied for shipping charges.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Quotation Owner <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Owner Details', value: 'jane.doe@company.com', record: { name: 'Jane Doe', role: 'Sales Rep', phone: '+1 234 567 8900' } })} /></span>, 'The user responsible for this quotation.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Territory <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Territory Details', value: 'North America', record: { name: 'North America', region: 'NA', manager: 'John Smith' } })} /></span>, 'Geographical territory linked to this quotation.', 'Optional'],
                    ['Campaign / Source / Medium', 'Marketing attribution fields.', 'Optional'],
                    ['Status', 'Current status: Draft, Submitted, Cancelled, Lost.', 'System updated'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="quotation-workflows">Step-by-Step Workflows</h2>
            <h3>1. Creating a Quotation</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to the <strong>Quotations</strong> module and click <strong>+ Add Quotation</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select if the quotation is for a <strong>Lead</strong> or <strong>Customer</strong>, then choose the record.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Set the <strong>Date</strong> and <strong>Valid Till</strong> date.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Add items to the <strong>Item Table</strong>. The system will pull rates from the selected Price List.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Apply a <strong>Tax Template</strong> if needed, and review the auto-calculated Totals.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Save</strong> as Draft, then <strong>Submit</strong> to finalize the document.</li>
            </ol>

            <h2 id="quotation-business-logic">Business Logic & Rules</h2>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>DocStatus:</strong> 0 = Draft (Editable), 1 = Submitted (Final/Locked), 2 = Cancelled.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Item Valuations:</strong> Items require an Item Code. The rate is fetched from the Price List unless manually overridden (if Ignore Pricing Rule is set).</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Taxes & Charges:</strong> Tax amounts are calculated per item and aggregated into the Tax Table based on the chosen Tax Template.</li>
              <li style={{ paddingLeft: '8px' }}><strong>Amendments:</strong> Once submitted, a quotation cannot be edited. It must be Cancelled and Amended, which creates a new version linked to the original (Amended From).</li>
            </ul>
          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#quotation-field-breakdown">Field Breakdown</a></li>
              <li><a href="#quotation-workflows">Workflows</a></li>
              <li><a href="#quotation-business-logic">Business Logic & Rules</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  sales_orders: {
    title: 'Sales Orders Management',
    icon: <ShoppingCart size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Sales Orders Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>A Sales Order is an official agreement between you and your customer. It ensures both you and the customer know exactly what is being sold, how much it costs, and when it will be delivered.</p>

            <div className="premium-card" style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>The Quotation Shortcut</h4>
              <p style={{ margin: 0, lineHeight: '1.6' }}>If you already sent a Quotation to this customer, just open that Quotation and click <strong>Create &gt; Sales Order</strong>. The system will magically fill in all the details for you!</p>
            </div>

            <h2 id="so-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of the fields in the Sales Order form.</p>

            {/* Section 1 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>1. General Details</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Series', 'Select the auto-numbering format (e.g., SO-).', '✅ Mandatory'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Customer <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Details', value: 'Acme Corp', record: { name: 'Acme Corp', industry: 'Manufacturing', territory: 'North America', status: 'Active' } })} /></span>, 'Select an existing customer or create a new Customer.', '✅ Mandatory'],
                    ['Current Date', 'Automatically set to today.', '✅ Mandatory'],
                    ['Delivery Date', 'Choose when the items need to be delivered.', '✅ Mandatory'],
                    ['Order Type', 'Choose Sales or Maintenance.', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 2 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>2. Accounting & Pricing</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Project & Cost Center', 'Link this order to specific projects or departments for accounting.', 'Optional'],
                    ['Currency', 'Set the billing currency.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Price List <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Price List Details', value: 'Standard Retail 2024', record: { name: 'Standard Retail 2024', currency: 'USD', active: 'Yes', valid_from: '2024-01-01' } })} /></span>, 'Apply a specific pricing tier.', 'Optional'],
                    ['Mode of Payment', 'Choose how the customer will pay (Cash, Bank, etc.).', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 3 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>3. Taxes & Terms</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Tax Category / Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Tax Template Details', value: 'Standard GST 18%', record: { name: 'Standard GST 18%', tax_type: 'GST', rate: '18%', applies_to: 'All Products' } })} /></span>, 'Select a preset template to auto-fill the tax table.', 'Optional'],
                    ['Advance Paid', 'Record any advance money received from the customer.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Payment Terms Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Payment Terms Details', value: '50% Advance, 50% on Delivery', record: { name: '50-50 Split', type: 'Milestone', advance_required: '50%', balance_due: 'On Delivery' } })} /></span>, 'Auto-fills the payment schedule grid.', 'Optional'],
                    ['Terms & Conditions', 'Select standard T&Cs, which loads rich text into the editor below.', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="so-workflows">Step-by-Step Workflows</h2>
            <h3>1. Creating a Sales Order</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to the <strong>Sales Orders</strong> module and click <strong>+ Add Sales Order</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select the <strong>Customer</strong> and <strong>Delivery Date</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Add items to the <strong>Item Table</strong>. The system will calculate amounts based on Quantity and Rate.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Apply a <strong>Tax Template</strong> and <strong>Payment Terms</strong> if needed.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Save</strong> as Draft. Review it, then click <strong>Submit</strong> to finalize the order.</li>
            </ol>

            <h2 id="so-business-logic">Statuses & Business Logic</h2>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Draft (0):</strong> The order is saved but not official. You can erase and rewrite anything without any issues.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Submitted (1):</strong> The order is locked and official. As a security measure to prevent accidental loss of official company records, the system will block you from deleting a Submitted order directly.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Cancelled (2):</strong> If the customer changes their mind, you can hit Cancel to void the order.</li>
              <li style={{ paddingLeft: '8px' }}><strong>Amendments:</strong> To fix a mistake on a Submitted order, Cancel it first. A new Amend button will appear which creates a fresh Draft containing all the old details.</li>
            </ul>
          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#so-field-breakdown">Field Breakdown</a></li>
              <li><a href="#so-workflows">Workflows</a></li>
              <li><a href="#so-business-logic">Business Logic</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  delivery_notes: {
    title: 'Delivery Notes Management',
    icon: <Truck size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Delivery Notes Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>A <strong>Delivery Note</strong> is a document that accompanies a shipment of goods. It provides details about the products and quantities being delivered to the customer.</p>

            <h2 id="dn-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of the fields in the Delivery Note form.</p>

            {/* Section 1 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>1. General Details</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Series', 'Select the auto-numbering format (e.g., DN-).', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Customer <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Details', value: 'Acme Corp', record: { name: 'Acme Corp', industry: 'Manufacturing', territory: 'North America', status: 'Active' } })} /></span>, 'Select an existing customer.', '✅ Mandatory'],
                    ['Date & Posting Time', 'The date and time the delivery is recorded.', 'Optional'],
                    ['Is Return', 'Check if this document is for items returned by the customer.', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 2 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>2. Accounting & Pricing</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Project & Cost Center', 'Link this delivery to specific projects or departments for accounting.', 'Optional'],
                    ['Currency', 'Set the billing currency.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Price List <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Price List Details', value: 'Standard Retail 2024', record: { name: 'Standard Retail 2024', currency: 'USD', active: 'Yes', valid_from: '2024-01-01' } })} /></span>, 'Apply a specific pricing tier.', 'Optional'],
                    ['Ignore Pricing Rule', 'Check this to bypass automatic pricing rules.', 'Optional'],
                    ['Group Same Items', 'Check this to group identical items into a single row.', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 3 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>3. Address & Contact</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Customer Address & Contact Person', 'Select billing address and contact.', 'Optional'],
                    ['Shipping & Dispatch Address Name', 'Select shipping and dispatch addresses.', 'Optional'],
                    ['Company Address & Contact Person', 'Select your company address and contact details.', 'Optional'],
                    ['Customer GSTIN & Company TRN', 'Tax identification numbers.', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 4 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>4. Items & Taxes</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Set Source Warehouse', 'Select the warehouse to deduct stock from.', 'Optional'],
                    ['Items Table', 'Add products/services, enter Quantity and Rate.', '✅ Mandatory'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Tax Category / Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Tax Template Details', value: 'Standard GST 18%', record: { name: 'Standard GST 18%', tax_type: 'GST', rate: '18%', applies_to: 'All Products' } })} /></span>, 'Select a preset template to auto-fill the tax table.', 'Optional'],
                    ['Additional Discount', 'Apply an extra discount on the Net Total or Grand Total.', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="dn-workflows">Step-by-Step Workflows</h2>
            <h3>1. Creating a Delivery Note</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to the <strong>Delivery Note</strong> module and click <strong>+ Add Delivery Note</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select the <strong>Customer</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Add items to the <strong>Item Table</strong>. The system will calculate amounts based on Quantity and Rate.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Apply a <strong>Tax Template</strong> if needed.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Save</strong> as Draft. Review all details, then click <strong>Submit</strong> to finalize the delivery.</li>
            </ol>

            <h2 id="dn-business-logic">Statuses & Business Logic</h2>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Draft:</strong> The delivery note is saved but not official yet. You can edit anything.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Submitted:</strong> The delivery note is official, locked, and ready to accompany the shipment.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Cancelled:</strong> A voided delivery note.</li>
            </ul>
          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#dn-field-breakdown">Field Breakdown</a></li>
              <li><a href="#dn-workflows">Workflows</a></li>
              <li><a href="#dn-business-logic">Business Logic</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  sales_invoices: {
    title: 'Sales Invoices Management',
    icon: <Receipt size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Sales Invoices Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>A <strong>Sales Invoice</strong> is the final bill you send to your customer to request payment for the products or services you provided.</p>

            <div className="premium-card" style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>Sales Order vs. Sales Invoice</h4>
              <p style={{ margin: 0, lineHeight: '1.6' }}>A <em>Sales Order</em> is a promise: "Yes, we will sell you 10 laptops."<br />A <em>Sales Invoice</em> is the actual bill: "We have provided the 10 laptops, please pay $10,000."</p>
            </div>

            <h2 id="si-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of the fields in the Sales Invoice form.</p>

            {/* Section 1 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>1. General Details</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Series', 'Select the auto-numbering format (e.g., SI-).', '✅ Mandatory'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Customer <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Details', value: 'Acme Corp', record: { name: 'Acme Corp', industry: 'Manufacturing', tax_id: 'TRN-987654321', status: 'Active' } })} /></span>, 'Select an existing customer or create a new Customer.', '✅ Mandatory'],
                    ['Company Tax ID', 'Enter the tax ID for the company.', 'Optional'],
                    ['Date & Posting Time', 'The date and time the invoice is recorded.', '✅ Mandatory'],
                    ['Payment Due Date', 'Choose when the customer is expected to pay.', '✅ Mandatory'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 2 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>2. Items & Taxes</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Update Stock', 'Check this box if you want this invoice to automatically deduct items from your inventory.', 'Optional'],
                    ['Items Table', 'Add products/services, enter Quantity and Rate.', '✅ Mandatory'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Tax Category / Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Tax Template Details', value: 'Standard GST 18%', record: { name: 'Standard GST 18%', tax_type: 'GST', rate: '18%', applies_to: 'All Products' } })} /></span>, 'Select a preset template to auto-fill the tax table.', 'Optional'],
                    ['Sales Taxes Table', 'Manually add tax rows (e.g., VAT 5%) and link to an Account Head.', 'Optional'],
                    ['Additional Discount', 'Apply an extra discount on the Net Total or Grand Total.', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Section 3 */}
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 16px 0' }}>3. Payments & Terms</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Field Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Required?</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Advance Payments', 'Use "Get Advances Received" to pull in money already paid.', 'Optional'],
                    ['Loyalty Points', 'Check the box to allow the customer to redeem their loyalty points for this invoice.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Payment Terms Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Payment Terms Details', value: 'Net 30', record: { name: 'Net 30', type: 'Credit', days: '30' } })} /></span>, 'Auto-fills the payment schedule grid.', 'Optional'],
                    ['Terms & Conditions', 'Select standard T&Cs, which loads rich text into the editor below.', 'Optional'],
                  ].map(([field, desc, req], i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{field}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{desc}</td>
                      <td style={{ padding: '10px 12px', color: req.startsWith('✅') ? '#059669' : 'var(--text-muted)', whiteSpace: 'nowrap', fontWeight: req.startsWith('✅') ? 600 : 400 }}>{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="si-workflows">Step-by-Step Workflows</h2>
            <h3>1. Creating a Sales Invoice</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to the <strong>Sales Invoice</strong> module and click <strong>+ Add Sales Invoice</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select the <strong>Customer</strong> and <strong>Payment Due Date</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Add items to the <strong>Item Table</strong>. Check <em>Update Stock</em> if you want to deduct inventory directly.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Apply a <strong>Tax Template</strong> and <strong>Payment Terms</strong> if needed.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Save</strong> as Draft. Review all totals at the bottom, then click <strong>Submit</strong> to finalize the bill and update accounting.</li>
            </ol>

            <h2 id="si-business-logic">Statuses & Business Logic</h2>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Draft (0):</strong> The invoice is saved but not official yet. You can edit anything.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Submitted (1):</strong> The invoice is official, locked, and ready to be sent to the customer. This updates your accounts.</li>
              <li style={{ marginBottom: '8px', paddingLeft: '8px' }}><strong>Cancelled (2):</strong> A voided invoice. It reverses the accounting impact of a submitted invoice.</li>
              <li style={{ paddingLeft: '8px' }}><strong>Payment Statuses:</strong> Tracked as <em>Unpaid</em>, <em>Partially Paid</em>, <em>Paid</em>, or <em>Overdue</em> based on Payments received against this invoice.</li>
            </ul>
          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#si-field-breakdown">Field Breakdown</a></li>
              <li><a href="#si-workflows">Workflows</a></li>
              <li><a href="#si-business-logic">Business Logic</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  customers: {
    title: 'Customers Management',
    icon: <Users size={24} />,
    content: (
      <div className="doc-section">
        <h2>Managing your Clients</h2>
        <p>The Customers module allows you to maintain a comprehensive database of all your clients.</p>

        <h3>Creating a Customer</h3>
        <ol className="styled-list">
          <li>Go to the <strong>Customers</strong> module from the main navigation.</li>
          <li>Click on the <strong>Add Customer</strong> button.</li>
          <li>Fill in the primary details including Name, Email, Phone, and Company.</li>
          <li>Save the record to add them to your database.</li>
        </ol>

        <h3>Data Management</h3>
        <ul className="styled-list">
          <li><strong>Edit:</strong> Update contact details or addresses as they change over time.</li>
          <li><strong>Delete:</strong> Remove obsolete records (restricted to Admin roles for security).</li>
        </ul>
      </div>
    )
  },

  role_permissions: {
    title: 'Roles & Permissions',
    icon: <Settings size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Users & Role Permissions Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Users & Role Permissions module is the core security architecture of KyleCRM. It governs user identity, multi-tenant workspace isolation, system role hierarchy, and fine-grained DocType permission rules.</p>

            <h2 id="overview-security">1. Security Model & Architecture</h2>
            <p>KyleCRM uses a robust <strong>Role-Based Access Control (RBAC)</strong> framework combined with <strong>Owner-Level Restrictions</strong> to protect sensitive business data.</p>
            <div className="premium-card" style={{ borderLeft: '4px solid #099268', marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 8px 0', color: '#0f172a' }}>Key Security Guarantees</h4>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', lineHeight: '1.6' }}>
                <li style={{ marginBottom: '6px' }}><strong>Authentication:</strong> JWT Token-based secure authentication for all API endpoints.</li>
                <li style={{ marginBottom: '6px' }}><strong>Workspace Isolation:</strong> User accounts are strictly bounded to their assigned company workspace schema.</li>
                <li><strong>Granular Guarding:</strong> Navigation links, buttons, and API routes dynamically enforce assigned role permissions using <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px' }}>PermissionGuard</code>.</li>
              </ul>
            </div>

            <h2 id="system-roles">2. System Role Hierarchy</h2>
            <p>Users in KyleCRM are assigned one or more roles that define their access privileges across the application:</p>

            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Role Breakdown</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-nav-hover)', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Role Name</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Scope & Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, borderBottom: '1px solid var(--border-color)' }}>Key Capabilities</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: '#099268', whiteSpace: 'nowrap' }}>Super Admin</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Global System Administrator</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Cross-workspace access, database schema allocation, global role permission configuration.</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: '#2563eb', whiteSpace: 'nowrap' }}>Admin</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Workspace Administrator</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Full workspace management, create/edit users, assign roles, manage custom doctype permissions, delete records.</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: '#d97706', whiteSpace: 'nowrap' }}>Sales Manager</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Sales Team Leader</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Overview of all team leads, opportunities, quotations, and sales orders. Assign deal owners.</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>Sales Executive / User</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Standard Operational Staff</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Manage assigned leads, convert opportunities, create quotations & sales orders. Owner-restricted editing.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 id="permission-matrix">3. Granular DocType Permission Matrix</h2>
            <p>Administrators can configure precise permissions per role across all system DocTypes (Entities) using the <strong>Role Permission Manager</strong> matrix:</p>

            <div className="image-container" style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1', boxShadow: '0 10px 25px rgba(0,0,0,0.08)', margin: '24px 0' }}>
              <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', color: '#1e293b' }}>user</h3>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>Role Permissions Manager</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span style={{ padding: '6px 16px', background: '#0f172a', color: '#fff', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}>Save</span>
                    <span style={{ padding: '6px 12px', background: '#f1f5f9', color: '#64748b', borderRadius: '6px', fontSize: '13px' }}>✕</span>
                  </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'center' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600 }}>Document Type</th>
                        <th style={{ padding: '10px' }}>Select All</th>
                        <th style={{ padding: '10px' }}>If Owner</th>
                        <th style={{ padding: '10px' }}>Create</th>
                        <th style={{ padding: '10px' }}>Read</th>
                        <th style={{ padding: '10px' }}>Write</th>
                        <th style={{ padding: '10px' }}>Delete</th>
                        <th style={{ padding: '10px' }}>Submit</th>
                        <th style={{ padding: '10px' }}>Cancel</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #f1f5f9', background: '#ffffff' }}>
                        <td style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: '#1e293b' }}>Lead</td>
                        <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                        <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                        <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                        <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                        <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                        <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                        <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                        <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                      </tr>
                      {['Opportunity', 'User', 'Company', 'Campaign', 'Salutation', 'Source', 'Territory', 'Industry', 'MarketSegment', 'Gender'].map((dt, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500, color: '#334155' }}>{dt}</td>
                          <td><input type="checkbox" disabled /></td>
                          <td><input type="checkbox" disabled /></td>
                          <td><input type="checkbox" disabled /></td>
                          <td><input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} /></td>
                          <td><input type="checkbox" disabled /></td>
                          <td><input type="checkbox" disabled /></td>
                          <td><input type="checkbox" disabled /></td>
                          <td><input type="checkbox" disabled /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="image-caption">Figure 1: Role Permissions Manager Modal - Granular DocType Action Matrix & Owner Restrictions</p>
            </div>

            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>13 Controlled DocTypes</h3>
              <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>
                <code>Lead</code>, <code>Opportunity</code>, <code>User</code>, <code>Company</code>, <code>Campaign</code>, <code>Salutation</code>, <code>Source</code>, <code>Territory</code>, <code>Industry</code>, <code>MarketSegment</code>, <code>Gender</code>, <code>Country</code>, <code>Currency</code>.
              </p>
              <h3 style={{ margin: '16px 0 12px 0', color: '#1e293b' }}>6 Standard Actions</h3>
              <ul className="styled-list">
                <li><strong>Create:</strong> Permission to add new records of this DocType.</li>
                <li><strong>Read:</strong> Permission to view list screens and detail pages.</li>
                <li><strong>Write:</strong> Permission to edit and update existing records.</li>
                <li><strong>Delete:</strong> Permission to permanently remove records.</li>
                <li><strong>Submit:</strong> Permission to lock and finalize records (e.g. Quotations, Sales Orders).</li>
                <li><strong>Cancel:</strong> Permission to void submitted transactions.</li>
              </ul>

              <h3 style={{ margin: '16px 0 12px 0', color: '#1e293b' }}>Owner-Based Restrictions</h3>
              <p>Each action can be restricted to <em>Owner-Only</em> (e.g., <code>read_if_owner</code>, <code>write_if_owner</code>, <code>delete_if_owner</code>). When enabled, a user can only perform that action on records where they are set as the <strong>Lead Owner</strong> or <strong>Opportunity Owner</strong>.</p>
            </div>

          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#overview-security">Security Model</a></li>
              <li><a href="#system-roles">System Roles</a></li>
              <li><a href="#permission-matrix">Permission Matrix</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  user: {
    title: "User Management",
    icon: <Users size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">User Management (Creating & Editing Users)</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <h2 id="user-field-breakdown">1. User Account Fields Breakdown</h2>
            <p>When creating or editing a User account, you will see a detailed form. Here is a breakdown of the core fields available in the <strong>User Details</strong> tab under <strong>Basic Information</strong>:</p>

            <div className="image-container" style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1', boxShadow: '0 10px 25px rgba(0,0,0,0.08)', margin: '24px 0' }}>
              <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '20px' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                  <div style={{ width: '120px', padding: '16px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#dbeafe', color: '#2563eb', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', fontSize: '18px' }}>RR</div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b' }}>Rahna R</div>
                    <div style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 6px' }}>user</div>
                    <span style={{ fontSize: '11px', background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>Active</span>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                      <input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} />
                      <span style={{ fontWeight: 600, fontSize: '13px', color: '#1e293b' }}>Enabled</span>
                    </div>

                    <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid #e2e8f0', marginBottom: '20px' }}>
                      <span style={{ padding: '8px 4px', fontSize: '13px', color: '#64748b', cursor: 'pointer' }}>User Details</span>
                      <span style={{ padding: '8px 4px', fontSize: '13px', color: '#2563eb', borderBottom: '2px solid #2563eb', fontWeight: 600, cursor: 'pointer' }}>Roles & Permissions</span>
                      <span style={{ padding: '8px 4px', fontSize: '13px', color: '#64748b', cursor: 'pointer' }}>More Information</span>
                      <span style={{ padding: '8px 4px', fontSize: '13px', color: '#64748b', cursor: 'pointer' }}>Settings</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '14px', color: '#1e293b' }}>Roles</h4>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>Select roles to assign, then click Save. Click "View Permissions" to inspect each role.</span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: 500, cursor: 'pointer' }}>Select All</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ padding: '12px 16px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <input type="checkbox" checked readOnly style={{ accentColor: '#2563eb' }} />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontWeight: 600, fontSize: '13.5px', color: '#0f172a' }}>User</span>
                              <span style={{ fontSize: '11px', background: '#dbeafe', color: '#1e40af', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>Assigned</span>
                            </div>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>Basic access</span>
                          </div>
                        </div>
                        <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: 500, cursor: 'pointer' }}>View Permissions &rarr;</span>
                      </div>

                      {[
                        { title: 'Sales Manager', desc: 'Can manage leads & opportunities' },
                        { title: 'Support Agent', desc: 'Can view and update tickets' },
                        { title: 'Admin', desc: 'Full access except system settings' },
                        { title: 'Administrator', desc: 'All system privileges' }
                      ].map((r, i) => (
                        <div key={i} style={{ padding: '12px 16px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input type="checkbox" disabled />
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '13.5px', color: '#334155' }}>{r.title}</div>
                              <span style={{ fontSize: '12px', color: '#64748b' }}>{r.desc}</span>
                            </div>
                          </div>
                          <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: 500, cursor: 'pointer' }}>View Permissions &rarr;</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <p className="image-caption">Figure 2: User Details Page - Roles & Permissions Assignment View</p>
            </div>

            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Basic Information Fields</h3>
              <ul className="styled-list" style={{ margin: 0 }}>
                <li><strong>Enabled:</strong> Checkbox at the top to activate or suspend account access.</li>
                <li><strong>Email Address:</strong> Unique primary login credential and notification email. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                <li><strong>Mobile Number:</strong> Contact phone number. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                <li><strong>Language:</strong> Primary system UI language for the user (e.g., English, Malayalam).</li>
                <li><strong>First Name, Middle Name, Last Name:</strong> Full name of the user. <em style={{ color: '#ef4444' }}>(First Name Mandatory)</em></li>
                <li><strong>Time Zone:</strong> Standard timezone offset for the user (e.g., UTC+05:30 Indian Standard Time).</li>
                <li><strong>Role:</strong> Select the system role (User, Admin, Administrator, Manager) that defines their access level.</li>
                <li><strong>Employee Type:</strong> Work agreement type (Full-time, Part-time, Contract, Intern, Freelancer). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                <li><strong>Country & Location:</strong> The user's primary country and city/office location.</li>
                <li><strong>Designation:</strong> Official job title (e.g., Sales Manager, Software Engineer).</li>
                <li><strong>Password & Confirm Password:</strong> Minimum 6 characters password for account login. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
              </ul>
            </div>

            <h2 id="user-workflows">2. Step-by-Step Workflows</h2>

            <h3>1. Creating a New User</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>From the left sidebar menu under <strong>Users & Permissions</strong>, click <strong>Users & Roles</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click the <strong>+ Add User</strong> button at the top right.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>In <em>User Details</em>, enter <strong>Email</strong>, <strong>First Name</strong>, <strong>Mobile</strong>, and set a <strong>Password</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>In <em>Roles & Permissions</em>, assign the appropriate role (Admin, User, or Sales Executive).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Configure optional Employee Type, Designation, Language, and Timezone settings.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong> to register the user in the workspace.</li>
            </ol>

            <h3>2. Managing Role Permissions in Bulk</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Open the <strong>Role Permission Manager</strong> modal for a role.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Review the matrix of DocTypes vs Actions (Create, Read, Write, Delete, Submit, Cancel).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Check or uncheck action checkboxes to grant or revoke rights.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Enable <em>If Owner</em> checkboxes for standard sales roles to enforce record-level ownership security.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save Bulk Permissions</strong> to apply changes immediately.</li>
            </ol>

            <h3>3. Suspending / Disabling User Access</h3>
            <p>To revoke a user's login access without deleting their historical audit records or assigned leads, edit the user account and toggle the <strong>Status (Enabled)</strong> switch to OFF.</p>

          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#user-field-breakdown">Fields Breakdown</a></li>
              <li><a href="#user-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    ),
    searchKeywords: ["user", "create user", "edit user", "employee type", "designation"]
  },

  dynamic_modules: {
    title: 'Dynamic Modules & Doctypes',
    icon: <Settings size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Dynamic Modules & Doctypes</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>KyleCRM introduces a powerful Metadata Driven Architecture that allows administrators to dynamically build new Modules, Data Types (Doctypes), and Fields directly from the Admin Settings, without writing a single line of code. This means you can customize the ERP to fit your exact business needs in minutes.</p>
            
            <h2 id="dyn-overview">1. Core Concepts (Overview)</h2>
            <p>Instead of hardcoding every feature, KyleCRM's dynamic engine uses metadata to render tables, forms, and database schemas on the fly. There are three main concepts to understand:</p>
            <ul className="styled-list">
              <li><strong>Modules:</strong> These are the main categories or groups in your sidebar (e.g., HR, Asset Management, Fleet Management). A Module acts as a folder that contains related Doctypes.</li>
              <li><strong>Doctypes (Data Types):</strong> These are the specific entities or tables within a module. For example, inside an "HR" Module, you might have "Employee", "Leave Application", and "Payroll" as Doctypes. Each Doctype automatically gets its own List View and Form View.</li>
              <li><strong>Docfields (Fields):</strong> These are the individual properties or inputs of a Doctype. For an "Employee" Doctype, the fields would be "First Name", "Age", "Date of Joining", etc.</li>
            </ul>

            <h2 id="dyn-modules">2. How to Create a New Module</h2>
            <p>Let's say you want to build a completely new "Vehicle Management" section for your business.</p>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Go to <strong>Admin Settings</strong> from the bottom of the left sidebar.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click on the <em>Modules</em> tab.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click the <strong>+ New Module</strong> button.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Enter the name (e.g., "Vehicle Management") and save it. You have now created a new category!</li>
            </ol>

            <h2 id="dyn-doctypes">3. How to Create a New Doctype</h2>
            <p>Now, let's create a form inside that Module.</p>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>In Admin Settings, switch to the <em>Doctypes</em> tab.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click the <strong>+ Add DocType</strong> button.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Enter the name of your form (e.g., "Vehicle Details").</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select the Module you just created ("Vehicle Management") from the dropdown. This links the form to the category.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Save the Doctype.</li>
            </ol>

            <h2 id="dyn-fields">4. How to Add Fields (Field Manager)</h2>
            <p>Your "Vehicle Details" form is empty. Let's add fields to it.</p>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>In the Doctypes tab, find "Vehicle Details" and click the <strong>Configure Fields</strong> button next to it.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>This opens the Field Manager. Click <strong>+ Add Field</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Field Name:</strong> E.g., "vehicle_number" (Use lowercase and underscores, no spaces).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Field Label:</strong> E.g., "Vehicle Number" (This is what the user sees on the form).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Field Type:</strong> Choose the type of data.
                <ul style={{ listStyleType: 'circle', paddingLeft: '20px', marginTop: '8px' }}>
                  <li><em>Data:</em> For short text (Names, Titles).</li>
                  <li><em>Int:</em> For whole numbers (Age, Quantity).</li>
                  <li><em>Select:</em> For a dropdown list. If you choose this, enter the options separated by commas in the Options field (e.g., "Car, Truck, Bike").</li>
                  <li><em>Link:</em> To link to another existing Doctype (e.g., linking a Vehicle to a specific Employee).</li>
                </ul>
              </li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}><strong>Is Mandatory:</strong> Check this box if the user MUST fill this field before saving.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save Field</strong>. Repeat this for as many fields as you need!</li>
            </ol>
            <p><strong>Important Step:</strong> After configuring everything, simply refresh your browser. You will immediately see your new "Vehicle Management" module in the left sidebar, complete with a working list view and form for "Vehicle Details"!</p>

            <h2 id="dyn-storage">5. How Data is Stored (Technical)</h2>
            <p>In traditional software, adding new fields requires a developer to write database migration scripts, which causes downtime. To avoid messy migrations, KyleCRM stores all custom records dynamically.</p>
            <p>We use a single, robust <code>dynamic_documents</code> table using PostgreSQL's native <strong>JSONB</strong> capabilities. When a user submits your custom "Vehicle Details" form, the data is saved as a JSON object. This provides lightning-fast reads, searchability, and infinite flexibility without altering the core SQL schema.</p>
            <p>When you delete a custom Doctype, the system's cascade logic will automatically clean up all associated JSONB data, keeping your database optimized.</p>

            <div className="alert-box info-box">
              <Info className="alert-icon" size={20} />
              <p><strong>Note on Core Doctypes:</strong> Currently, the dynamic field configuration applies only to Custom Doctypes created via Admin Settings. Built-in Core Doctypes (like Lead, Opportunity, Sales Order) rely on standard rigid schemas to support advanced enterprise features and reporting.</p>
            </div>
          </div>
          
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#dyn-overview">1. Core Concepts</a></li>
              <li><a href="#dyn-modules">2. Creating Modules</a></li>
              <li><a href="#dyn-doctypes">3. Creating Doctypes</a></li>
              <li><a href="#dyn-fields">4. Adding Fields</a></li>
              <li><a href="#dyn-storage">5. Data Storage</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  warehouse: {
    title: 'Warehouse Management',
    icon: <WarehouseIcon size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Warehouse Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Warehouse module is your central control panel for defining and managing physical and virtual storage locations. Whether you have a single stockroom or a complex multi-location distribution network, this module helps you organize where your inventory lives.</p>

            <h2 id="warehouse-field-breakdown">Complete Field Breakdown</h2>
            <p>When you create or edit a Warehouse, you will fill out a detailed form. Here is exactly what every field means and how it impacts your inventory management:</p>

            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Basic Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Warehouse Name:</strong> A clear, descriptive name for the warehouse (e.g., "Main Store", "Finished Goods"). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Company:</strong> The specific company entity this warehouse belongs to, crucial for multi-company setups.</li>
                  <li><strong>Warehouse Type:</strong> Categorizes the warehouse (e.g., Transit, Fixed, Store). This helps in filtering and reporting.</li>
                  <li><strong>Account:</strong> The corresponding account in your chart of accounts. This links your physical inventory to your financial ledgers.</li>
                  <li><strong>Parent Warehouse:</strong> Used to create a hierarchy. For example, "Aisle 1" could have a Parent Warehouse of "Main Store".</li>
                  <li><strong>Default In-Transit Warehouse:</strong> The default warehouse used temporarily when goods are in transit between locations.</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Contact & Address Details</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '12px' }}>Maintaining accurate contact info helps your logistics and delivery teams know exactly where to go and who to call.</p>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Contact Information:</strong> Email ID, Phone No, and Mobile No for the warehouse manager or the specific location.</li>
                  <li><strong>Address:</strong> Physical location details including Address Line 1, Address Line 2, City, State, and PIN code.</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Settings & Flags</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Is Group:</strong> Check this if the warehouse is merely a grouping node (like a folder). Group warehouses cannot contain actual stock directly; only their child warehouses can.</li>
                  <li><strong>Is Rejected Warehouse:</strong> Check this to designate this location for storing rejected, damaged, or returned goods that shouldn't mix with sellable inventory.</li>
                  <li><strong>Disabled:</strong> Check this to deactivate the warehouse. It will no longer appear in dropdowns for new transactions.</li>
                </ul>
              </div>
            </div>

            <h2 id="warehouse-workflows">Step-by-Step Workflows</h2>

            <h3>1. Creating a New Warehouse</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>From the left sidebar menu, navigate to <strong>Warehouse</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click the <strong>+ Add Warehouse</strong> button at the top right of the screen.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Enter the <strong>Warehouse Name</strong> (this is the only strictly mandatory field).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Fill in the Company and Account details to ensure financial integration.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>. Your warehouse is now ready to receive stock.</li>
            </ol>

            <h3>2. Setting up a Warehouse Hierarchy</h3>
            <p>If your warehouse is large, you might want to track stock by specific racks or bins.</p>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>First, create your main building (e.g., "Central Warehouse"). Check the <strong>Is Group</strong> box.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Next, create a new warehouse for a specific area (e.g., "Aisle A").</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>In the <strong>Parent Warehouse</strong> field, select "Central Warehouse". Do not check 'Is Group' for this one.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Now, when receiving items, you can specify "Aisle A", and it will roll up to the total stock of "Central Warehouse" in your reports.</li>
            </ol>

          </div>
          
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#warehouse-field-breakdown">Field Breakdown</a></li>
              <li><a href="#warehouse-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  uom: {
    title: 'Unit of Measure (UOM)',
    icon: <Ruler size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Unit of Measure (UOM)</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Unit of Measure (UOM) module is crucial for inventory, sales, and purchasing. It defines how your items are quantified—whether by weight, volume, length, or count.</p>

            <h2 id="uom-field-breakdown">Complete Field Breakdown</h2>
            <p>Setting up your UOMs correctly from the start ensures accurate stock valuations and seamless conversions during trade. Here is a detailed breakdown of the UOM form:</p>

            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Basic Identification</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>UOM Name:</strong> The full name of the unit (e.g., "Kilogram", "Box"). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Short Name & Code:</strong> Standard abbreviations used in reports and invoices (e.g., "Kg", "Bx").</li>
                  <li><strong>UOM Type:</strong> Categorizes the unit (e.g., Weight, Volume, Length, Count).</li>
                  <li><strong>Description:</strong> A brief note about the unit for internal clarity.</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Role Flags (Checkboxes)</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '12px' }}>These flags determine where and how this UOM can be used across the CRM:</p>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Is Active:</strong> Indicates if the UOM is currently in use.</li>
                  <li><strong>Is Inventory / Sales / Purchase UOM:</strong> Restricts or allows the UOM to be used in stock counting, selling, or buying respectively.</li>
                  <li><strong>Is Weight / Volume / Packaging UOM:</strong> Defines physical properties, which is important for shipping and packaging calculations.</li>
                  <li><strong>Allow Fraction:</strong> Check this if the unit can be divided (e.g., you can sell 1.5 Kg of sugar, but you cannot sell 1.5 TVs).</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Advanced Settings & Tables</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Decimal Precision:</strong> Defines how many decimal places are tracked (e.g., 2 or 3).</li>
                  <li><strong>Packaging Level:</strong> Used to define hierarchy in packaging (e.g., Level 1 = Each, Level 2 = Box, Level 3 = Pallet).</li>
                  <li><strong>Barcodes (Table):</strong> You can assign multiple barcodes to a single UOM for scanning purposes (e.g., EAN, UPC).</li>
                  <li><strong>Conversions (Table):</strong> Define how this UOM translates to others (e.g., 1 Box = 10 Each). You can also flag if the conversion is density-dependent.</li>
                </ul>
              </div>
            </div>

            <h2 id="uom-workflows">Step-by-Step Workflows</h2>

            <h3>1. Creating a New UOM</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to the <strong>Unit of Measure</strong> module from the sidebar.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>+ Add UOM</strong> at the top right.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Enter the <strong>UOM Name</strong> (e.g., "Box of 10").</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Check the appropriate role flags (e.g., Is Sales UOM, Is Packaging UOM).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Ensure <strong>Allow Fraction</strong> is unchecked if the item cannot be split.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>.</li>
            </ol>

            <h3>2. Setting up UOM Conversions</h3>
            <p>Conversions are essential when you buy in one unit (e.g., Pallet) but sell in another (e.g., Each).</p>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Open your larger UOM (e.g., "Box").</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Scroll down to the <strong>Conversions</strong> table and click <strong>Add Row</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>In <strong>To UOM</strong>, select your base unit (e.g., "Each").</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Set the <strong>Conversion Factor</strong> (e.g., 10). This means 1 Box = 10 Each.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Save the UOM. Now the system will automatically calculate stock when you receive a Box but sell an Each.</li>
            </ol>

          </div>
          
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#uom-field-breakdown">Field Breakdown</a></li>
              <li><a href="#uom-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  customer_group: {
    title: 'Customer Group',
    icon: <Users size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Customer Group</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Customer Group module allows you to classify your customers into logical categories (e.g., Commercial, Retail, Government). This classification is crucial for applying specific pricing rules, payment terms, and credit limits to an entire group of customers at once.</p>

            <h2 id="cg-field-breakdown">Complete Field Breakdown</h2>
            <p>When you create or edit a Customer Group, you can define default behaviors that will automatically apply to any customer assigned to this group:</p>

            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Basic Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Group Name:</strong> A unique name for the customer group (e.g., "Wholesale"). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Parent Group:</strong> Used to create a hierarchy (e.g., "Government" could be a parent to "Local Govt" and "State Govt").</li>
                  <li><strong>Is Group:</strong> Check this if this group is just a folder/category that contains other sub-groups. If checked, you cannot assign a customer directly to this group.</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Default Settings</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '12px' }}>These defaults are automatically fetched when creating a Sales Order or Invoice for a customer in this group.</p>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Default Price List:</strong> Assign a specific price list (e.g., "Wholesale Prices"). This ensures customers in this group always get the correct pricing.</li>
                  <li><strong>Default Payment Terms:</strong> Set standard payment terms (e.g., "Net 30").</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Credit Limits (Table)</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '12px' }}>You can set financial boundaries to mitigate risk when dealing with this group of customers.</p>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Company:</strong> The specific company entity for which the credit limit applies.</li>
                  <li><strong>Credit Limit:</strong> The maximum outstanding monetary amount allowed for customers in this group.</li>
                  <li><strong>Bypass Credit Limit Check:</strong> If checked, the system will ignore the credit limit and allow sales even if the limit is exceeded.</li>
                </ul>
              </div>
            </div>

            <h2 id="cg-workflows">Step-by-Step Workflows</h2>

            <h3>1. Creating a New Customer Group</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>Customer Groups</strong> in the CRM.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>+ Add Customer Group</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Enter a clear <strong>Group Name</strong> (e.g., "VIP Customers").</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>If you want them to get a specific discount, set the <strong>Default Price List</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Save the group. You can now select "VIP Customers" when creating or editing a Customer.</li>
            </ol>

            <h3>2. Setting up a Group Hierarchy</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Create a high-level group called "All Customers" and check the <strong>Is Group</strong> box.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Create another group called "Commercial". Select "All Customers" as its <strong>Parent Group</strong>, and check <strong>Is Group</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Create a final group called "Retail". Select "Commercial" as its <strong>Parent Group</strong>, but DO NOT check 'Is Group'.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Now you can assign real customers to "Retail", and your sales reports will roll up cleanly into "Commercial" and "All Customers".</li>
            </ol>
          </div>
          
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#cg-field-breakdown">Field Breakdown</a></li>
              <li><a href="#cg-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  tax_template: {
    title: 'Tax Template',
    icon: <Receipt size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Tax Template</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Tax Template module helps you define standardized tax categories that can be applied to items, sales orders, and invoices. By grouping taxes into templates, you ensure consistency and save time during data entry.</p>

            <h2 id="tax-template-fields">Field Breakdown</h2>
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Basic Details</h3>
              <ul className="styled-list" style={{ margin: 0 }}>
                <li><strong>Tax Template Name:</strong> A descriptive name for the tax template (e.g., "Standard VAT 5%", "Zero Rated"). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                <li><strong>Description:</strong> Additional details or internal notes about when to use this specific tax template.</li>
                <li><strong>Is Active:</strong> A toggle to activate or deactivate the template. Inactive templates will not appear in selection dropdowns for new transactions.</li>
              </ul>
            </div>

            <h2 id="tax-template-types">Sales vs. Purchase Tax Templates</h2>
            <p>While the Tax Template creation process is simple, it is important to differentiate between templates used for selling and buying, as they often map to different accounting ledgers in the backend.</p>
            
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px', borderLeft: '4px solid #3b82f6' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Sales Tax Templates</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>
                  Used when you are selling goods or services to a customer (e.g., Quotations, Sales Orders, Sales Invoices). These templates usually represent <strong>Output Tax</strong> (tax collected from customers that you owe to the government).
                  <br/><br/>
                  <em>Example:</em> You might create a template named <strong>"Standard Output VAT 5%"</strong> and set it as the default tax template for your local Customer Groups.
                </p>
              </div>

              <div className="premium-card" style={{ marginBottom: '24px', borderLeft: '4px solid #10b981' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Purchase Tax Templates</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>
                  Used when you are buying goods or services from a supplier (e.g., Purchase Orders, Purchase Invoices). These templates usually represent <strong>Input Tax</strong> (tax you paid to suppliers that you can claim back from the government).
                  <br/><br/>
                  <em>Example:</em> You might create a template named <strong>"Standard Input VAT 5%"</strong> to apply whenever you receive bills from your local suppliers.
                </p>
              </div>
            </div>

            <h2 id="tax-template-workflows">Workflows</h2>
            <h3>Creating a New Tax Template</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>Tax Templates</strong> in the CRM.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>+ Add Tax Template</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Provide a clear <strong>Name</strong> that indicates if it's for sales or purchase (e.g., "Output VAT 5%" or "Input VAT 5%").</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Provide a <strong>Description</strong> detailing when it should be used.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Ensure <strong>Is Active</strong> is checked.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>. You can now apply this template to your sales and purchasing documents.</li>
            </ol>
          </div>
          
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#tax-template-fields">Field Breakdown</a></li>
              <li><a href="#tax-template-types">Sales vs. Purchase</a></li>
              <li><a href="#tax-template-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  items: {
    title: 'Items & Products',
    icon: <Package size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Items & Products</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Items module is the core of your inventory, sales, and purchasing. It allows you to manage all the products and services your company buys, sells, or manufactures.</p>

            <h2 id="items-components">Core Components</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Item</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>The actual product or service. Contains pricing, dimensions, tax rates, and inventory details.</p>
              </div>
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Item Group</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>Used to categorize items (e.g., Electronics, Services, Raw Materials). Helps in filtering reports and setting default accounting ledgers.</p>
              </div>
              <div className="premium-card" style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Item Attribute</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>Used to define variations of an item (e.g., Color, Size). Helps in creating item variants without creating separate independent items.</p>
              </div>
            </div>

            <h2 id="items-fields">Field Breakdown (Item)</h2>
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Basic Details</h3>
              <ul className="styled-list" style={{ margin: 0 }}>
                <li><strong>Item Code:</strong> A unique identifier or SKU for the item. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                <li><strong>Item Name:</strong> The full name of the product or service.</li>
                <li><strong>Item Group:</strong> The category this item belongs to.</li>
                <li><strong>Default UOM:</strong> The primary Unit of Measure (e.g., Nos, Kg, Box).</li>
                <li><strong>Is Stock Item:</strong> Check this if you want to track inventory levels. Uncheck for services.</li>
                <li><strong>Allow Sales / Purchase:</strong> Toggles to determine if this item can be sold or bought.</li>
              </ul>
            </div>

            <h2 id="items-workflows">Workflows</h2>
            <h3>Creating a New Item</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Ensure you have created the necessary <strong>Item Groups</strong> and <strong>UOMs</strong> first.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>Items</strong> in the CRM and click <strong>+ Add Item</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Fill in the Item Code, Name, and Group.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Configure standard Selling and Purchasing rates if applicable.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>. The item can now be used in Quotations, Orders, and Invoices.</li>
            </ol>
          </div>
          
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#items-components">Components</a></li>
              <li><a href="#items-fields">Field Breakdown</a></li>
              <li><a href="#items-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  suppliers: {
    title: 'Suppliers',
    icon: <Truck size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Suppliers</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Suppliers module helps you manage the vendors and companies you purchase goods and services from. Maintaining an accurate supplier database is critical for seamless procurement and accounts payable operations.</p>

            <h2 id="suppliers-components">Core Components</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Supplier</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>The individual or company you are buying from. Contains contact details, addresses, and payment terms.</p>
              </div>
              <div className="premium-card" style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Supplier Group</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>Categorizes suppliers (e.g., Local, Overseas, Hardware, Services). Useful for reporting and defaulting tax templates or payment terms.</p>
              </div>
            </div>

            <h2 id="suppliers-fields">Field Breakdown (Supplier)</h2>
            <div className="premium-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Basic Details</h3>
              <ul className="styled-list" style={{ margin: 0 }}>
                <li><strong>Supplier Name:</strong> The official name of the vendor. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                <li><strong>Supplier Group:</strong> The category they belong to.</li>
                <li><strong>Default Payment Terms:</strong> Standard payment terms agreed with this supplier (e.g., Net 30).</li>
                <li><strong>Contact Details:</strong> Primary email and phone number for communication.</li>
                <li><strong>Primary Address:</strong> The main billing or shipping address of the supplier.</li>
              </ul>
            </div>

            <h2 id="suppliers-workflows">Workflows</h2>
            <h3>Creating a New Supplier</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Ensure you have created the necessary <strong>Supplier Groups</strong> first.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>Suppliers</strong> in the CRM and click <strong>+ Add Supplier</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Fill in the Supplier Name and assign them to a Group.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Add their primary contact and address details.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>. The supplier can now be selected in Purchase Orders and Purchase Invoices.</li>
            </ol>
          </div>
          
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#suppliers-components">Components</a></li>
              <li><a href="#suppliers-fields">Field Breakdown</a></li>
              <li><a href="#suppliers-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  price_list: {
    title: 'Price List',
    icon: <DollarSign size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Price List</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Price List module allows you to maintain different pricing structures for your items. You can create multiple price lists based on customer types, regions, or whether it's for buying or selling.</p>

            <h2 id="pricelist-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Basic Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Price List Name:</strong> The name identifying this specific price structure (e.g., Standard Retail, Wholesale). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Currency:</strong> The currency in which the prices for this list are maintained (e.g., USD, INR).</li>
                  <li><strong>Buying:</strong> Check this if the price list is meant for purchasing items from suppliers.</li>
                  <li><strong>Selling:</strong> Check this if the price list is used for selling items to customers.</li>
                  <li><strong>Price Not UOM Dependent:</strong> If checked, the item price remains the same regardless of the Unit of Measure used.</li>
                </ul>
              </div>
            </div>

            <h2 id="pricelist-workflows">Workflows</h2>
            <h3>Creating a New Price List</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>Price Lists</strong> in the CRM.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>+ Add Price List</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Provide a descriptive name and select the base Currency.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select if it's for <strong>Buying</strong>, <strong>Selling</strong>, or both.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>. You can now use this Price List in Orders, Invoices, and Item Pricing.</li>
            </ol>
          </div>
          
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#pricelist-fields">Field Breakdown</a></li>
              <li><a href="#pricelist-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  payment_entry: {
    title: 'Payment Entry',
    icon: <CreditCard size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Payment Entry</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Payment Entry module allows you to record incoming and outgoing payments. It helps you track payments made against Sales Invoices by customers, or payments made to suppliers for Purchase Invoices.</p>

            <h2 id="payment-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Basic Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Payment Type:</strong> Indicates whether this is a 'Receive' (from Customer) or 'Pay' (to Supplier) transaction.</li>
                  <li><strong>Party Type & Party:</strong> The entity you are transacting with (e.g., Customer: Acme Corp).</li>
                  <li><strong>Paid Amount:</strong> The total amount paid or received.</li>
                  <li><strong>Mode of Payment:</strong> How the payment was transacted (e.g., Cash, Bank Transfer, Credit Card).</li>
                  <li><strong>Reference No & Date:</strong> To track check numbers or bank transaction IDs.</li>
                </ul>
              </div>
            </div>

            <h2 id="payment-workflows">Workflows</h2>
            <h3>Recording a Payment</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>Payment Entry</strong> and click <strong>+ Add</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select if you are Receiving or Paying, and select the corresponding Party.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Enter the Payment Amount and the Mode of Payment.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Allocate the amount to outstanding invoices if needed.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong> and <strong>Submit</strong>.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#payment-fields">Field Breakdown</a></li>
              <li><a href="#payment-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  sales_return: {
    title: 'Sales Return',
    icon: <Undo2 size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Sales Return</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Sales Return (or Credit Note) module is used when a customer returns goods that were previously sold and invoiced. It helps in reversing the inventory deduction and adjusting the customer's outstanding balance.</p>

            <h2 id="salesreturn-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Basic Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Is Return:</strong> A checkbox indicating that this invoice is actually a return (Credit Note).</li>
                  <li><strong>Return Against:</strong> The original Sales Invoice number against which the items are being returned.</li>
                  <li><strong>Customer:</strong> The customer returning the items.</li>
                  <li><strong>Items Table:</strong> The specific items being returned, along with quantities (usually entered as negative).</li>
                </ul>
              </div>
            </div>

            <h2 id="salesreturn-workflows">Workflows</h2>
            <h3>Processing a Sales Return</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Open the original <strong>Sales Invoice</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click on <strong>Create {'>'} Sales Return</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>The system will automatically generate a new invoice with the 'Is Return' flag checked and quantities inverted.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Adjust the items or quantities if only a partial return is being made.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong> and <strong>Submit</strong>.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#salesreturn-fields">Field Breakdown</a></li>
              <li><a href="#salesreturn-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  accounts_finance: {
    title: 'Accounts & Finance',
    icon: <Landmark size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Accounts & Finance</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Accounts & Finance module is the backbone of your business's financial tracking. It consolidates data from Sales, Purchasing, and Inventory to provide a comprehensive view of your financial health.</p>

            <h2 id="finance-components">Core Components</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Chart of Accounts</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>The tree structure of all your financial ledgers (Assets, Liabilities, Equity, Income, Expenses). Every transaction ultimately hits these accounts.</p>
              </div>
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Cost Center</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>Used to track profitability by department, project, or location. Allows you to segment your income and expenses.</p>
              </div>
              <div className="premium-card" style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Journal Entry</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>The manual method of recording accounting entries (like depreciation, adjustments, or manual bank entries) that don't fit into standard invoices or payments.</p>
              </div>
            </div>

            <h2 id="finance-workflows">Workflows</h2>
            <h3>Managing Financials</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Ensure your <strong>Chart of Accounts</strong> is properly configured according to your business needs.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Create necessary <strong>Cost Centers</strong> to track segmented budgets.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Most accounting entries are generated automatically from Sales Invoices, Purchase Invoices, and Payment Entries.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Use <strong>Journal Entries</strong> for any manual adjustments required by your accountant.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#finance-components">Components</a></li>
              <li><a href="#finance-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  sales_support: {
    title: 'Sales Support',
    icon: <Headphones size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Sales Support</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Sales Support module ensures your sales team has the necessary resources, collateral, and backing to effectively close deals. It bridges the gap between marketing, customer service, and direct sales.</p>
            
            <h2 id="salessupport-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Basic Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Support Ticket ID:</strong> A unique identifier for the support request. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Sales Person:</strong> The sales representative requesting support.</li>
                  <li><strong>Opportunity / Lead:</strong> The specific deal this support request is linked to.</li>
                  <li><strong>Support Type:</strong> Categorizes the request (e.g., Technical Demo, Proposal Writing, Pricing Approval).</li>
                  <li><strong>Status:</strong> The current state of the request (Open, In Progress, Resolved).</li>
                  <li><strong>Priority:</strong> The urgency of the request (High, Medium, Low).</li>
                </ul>
              </div>
            </div>

            <h2 id="salessupport-workflows">Workflows</h2>
            <h3>Creating a Sales Support Request</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>Sales Support</strong> and click <strong>+ Add Request</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select the <strong>Sales Person</strong> and link it to the relevant <strong>Opportunity</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Describe the assistance needed in detail.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Assign the request to the relevant support team member.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>. The assigned person will be notified to take action.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#salessupport-fields">Field Breakdown</a></li>
              <li><a href="#salessupport-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  crm_support: {
    title: 'CRM Support',
    icon: <LifeBuoy size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">CRM Support</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The CRM Support module helps you manage post-sales customer service, ticketing, and issue resolution to ensure high customer satisfaction and retention.</p>
            
            <h2 id="crmsupport-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Issue Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Issue Number:</strong> A unique auto-generated ID for tracking the complaint.</li>
                  <li><strong>Customer:</strong> The customer raising the issue.</li>
                  <li><strong>Raised By:</strong> The contact person's name and email.</li>
                  <li><strong>Subject & Description:</strong> A detailed explanation of the problem.</li>
                  <li><strong>Status:</strong> The ticket's state (Open, Replied, Resolved, Closed).</li>
                  <li><strong>Assigned To:</strong> The support agent handling the ticket.</li>
                </ul>
              </div>
            </div>

            <h2 id="crmsupport-workflows">Workflows</h2>
            <h3>Managing a Customer Issue</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>When a customer complains, navigate to <strong>CRM Support</strong> and click <strong>+ Add Issue</strong> (or it may be auto-created via email integration).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select the <strong>Customer</strong> and document the <strong>Subject</strong> and <strong>Description</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Assign the issue to a support agent.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Communicate with the customer through the ticket and update the <strong>Status</strong> as progress is made.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Once resolved, mark the Status as <strong>Resolved</strong> and close the ticket.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#crmsupport-fields">Field Breakdown</a></li>
              <li><a href="#crmsupport-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  projects: {
    title: 'Projects',
    icon: <Briefcase size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Projects</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Projects module allows you to track long-term deliverables, manage tasks, and monitor the progress of internal or client-facing initiatives.</p>
            
            <h2 id="projects-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Project Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Project Name:</strong> The title of the initiative. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Status:</strong> The current phase (e.g., Planning, Execution, Completed).</li>
                  <li><strong>Expected Start Date & End Date:</strong> The timeline for the project.</li>
                  <li><strong>Customer:</strong> If this is a client-facing project, the associated customer.</li>
                  <li><strong>Estimated Cost:</strong> The projected budget for the project.</li>
                  <li><strong>Tasks Table:</strong> The sub-tasks required to complete the project, assigned to specific users.</li>
                </ul>
              </div>
            </div>

            <h2 id="projects-workflows">Workflows</h2>
            <h3>Creating and Tracking a Project</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>Projects</strong> and click <strong>+ Add Project</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Enter the <strong>Project Name</strong>, dates, and assign a <strong>Customer</strong> if applicable.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Add individual tasks in the Tasks Table and assign them to team members.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>As team members complete tasks, the overall project completion percentage will automatically update.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#projects-fields">Field Breakdown</a></li>
              <li><a href="#projects-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  hr_employee: {
    title: 'HR / Employee',
    icon: <UserCircle size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">HR / Employee</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The HR / Employee module is designed to manage your workforce, maintain employee records, and track attendance, leaves, and payroll details.</p>
            
            <h2 id="hr-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Employee Profile</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Employee ID:</strong> A unique identifier for the employee.</li>
                  <li><strong>First Name & Last Name:</strong> The employee's full name. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Date of Joining:</strong> When the employee started working.</li>
                  <li><strong>Department & Designation:</strong> The employee's role within the organization.</li>
                  <li><strong>Status:</strong> Active, Inactive, or Left.</li>
                  <li><strong>Salary / CTC:</strong> The compensation package details.</li>
                </ul>
              </div>
            </div>

            <h2 id="hr-workflows">Workflows</h2>
            <h3>Onboarding a New Employee</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>HR / Employee</strong> and click <strong>+ Add Employee</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Fill in the personal details, including <strong>Name</strong> and contact info.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Assign the employee to a <strong>Department</strong> and provide a <strong>Designation</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Set the <strong>Date of Joining</strong> and <strong>Salary</strong> details.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>. The employee is now active in the system and can be linked to a User account.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#hr-fields">Field Breakdown</a></li>
              <li><a href="#hr-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  banking: {
    title: 'Banking',
    icon: <Banknote size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Banking</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Banking module helps you manage your company's bank accounts, track transactions, and perform bank reconciliations.</p>
            
            <h2 id="banking-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Bank Account Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Bank Account Name:</strong> A descriptive name (e.g., Chase Checking). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Bank Name:</strong> The name of the financial institution.</li>
                  <li><strong>Account Number:</strong> The official account number.</li>
                  <li><strong>Company:</strong> The company this account belongs to.</li>
                  <li><strong>Linked Account (Chart of Accounts):</strong> The corresponding ledger in your Chart of Accounts for tracking balance.</li>
                </ul>
              </div>
            </div>

            <h2 id="banking-workflows">Workflows</h2>
            <h3>Performing a Bank Reconciliation</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to the <strong>Bank Reconciliation</strong> tool within the Banking module.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select the <strong>Bank Account</strong> and upload your bank statement (or enter dates manually).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>The system will list all uncleared Payment Entries and Journal Entries for this account.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Match the system entries with the actual transactions on your bank statement and set the <strong>Clearance Date</strong>.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Once all matched, click <strong>Update</strong> to reconcile the ledger.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#banking-fields">Field Breakdown</a></li>
              <li><a href="#banking-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  system_settings: {
    title: 'System / Settings',
    icon: <Settings size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">System / Settings</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The System / Settings module provides global configuration options for your CRM environment, ensuring the software aligns with your specific business rules.</p>
            
            <h2 id="settings-fields">Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Global Settings</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Default Company:</strong> The primary company loaded when creating new records.</li>
                  <li><strong>Country & Timezone:</strong> Sets the default formatting for dates and times.</li>
                  <li><strong>Default Currency:</strong> The base currency for accounting and reporting.</li>
                  <li><strong>Session Expiry:</strong> How long a user can remain inactive before being logged out.</li>
                  <li><strong>Email Integrations:</strong> SMTP settings for sending outgoing emails from the CRM.</li>
                </ul>
              </div>
            </div>

            <h2 id="settings-workflows">Workflows</h2>
            <h3>Configuring Your System Defaults</h3>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Navigate to <strong>System / Settings</strong> (usually restricted to System Managers/Admins).</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Review the <strong>Company</strong> and <strong>Localization</strong> settings to ensure they match your region.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Set your <strong>Default Currency</strong>. Note: Changing this later can affect historical financial data!</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Configure <strong>Email Settings</strong> so the system can send invoices and alerts.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click <strong>Save</strong>. Some changes may require a system reload or cache clear to take effect.</li>
            </ol>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#settings-fields">Field Breakdown</a></li>
              <li><a href="#settings-workflows">Workflows</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  supplier_quotation: {
    title: 'Supplier Quotation',
    icon: <ShoppingCart size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Supplier Quotation Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>
              A <strong>Supplier Quotation</strong> is a formal document received from a supplier showing the prices, discounts, and terms for items or services we want to purchase. It helps us evaluate and compare prices before creating a Purchase Order.
            </p>

            <h2 id="sq-field-breakdown">Complete Field Breakdown</h2>
            <p>When you create or review a Supplier Quotation, you will work with several key fields. Here is exactly what every field means:</p>

            <div className="field-breakdown-sections">
              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. General Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Series:</strong> Auto-generated ID series for the quotation (e.g., SQ-.YYYY.-). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Date:</strong> The date the quotation record was created in the system.</li>
                  <li><strong>Valid Till:</strong> The date until which the prices and terms offered by the supplier remain valid.</li>
                  <li><strong>Supplier:</strong> The name of the vendor providing the quotation. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Quotation Number:</strong> The reference or document number provided by the supplier (useful for cross-referencing).</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Accounting & Currency</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Company:</strong> Your company for which this quotation is being recorded.</li>
                  <li><strong>Currency:</strong> The currency in which the supplier has quoted the prices (e.g., AED, USD).</li>
                  <li><strong>Price List:</strong> A specific price list linked to this supplier, if applicable.</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Items Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Item Code/Name:</strong> The specific product or service being quoted.</li>
                  <li><strong>Quantity (Qty):</strong> The number of items you intend to purchase.</li>
                  <li><strong>Rate:</strong> The unit price offered by the supplier.</li>
                  <li><strong>Amount:</strong> The total cost for the item row (Calculated as Qty × Rate).</li>
                  <p style={{ marginTop: '10px', fontSize: '13px', color: '#64748b' }}>* Note: The <strong>Total Quantity</strong>, <strong>Subtotal</strong>, <strong>Net Total</strong>, and <strong>Grand Total</strong> are calculated automatically by the system based on the items you enter.</p>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>4. Taxes & Discounts</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Taxes & Charges Template:</strong> A preset template to quickly apply standard tax rules (like VAT 5%) to the quotation.</li>
                  <li><strong>Additional Discount On:</strong> Select whether any extra discount provided by the supplier should be applied on the Grand Total or the Net Total.</li>
                  <li><strong>Additional Discount Amount / %:</strong> The exact monetary value or percentage of the additional discount.</li>
                </ul>
              </div>

              <div className="premium-card" style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>5. Payment & Terms</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Payment Terms Template:</strong> The agreed schedule for payments (e.g., 50% Advance, 50% on Delivery).</li>
                  <li><strong>Terms & Conditions:</strong> A predefined text template outlining the legal or operational agreements for this quotation.</li>
                </ul>
              </div>
            </div>

            <h2 id="sq-workflow">Workflow & Usage</h2>
            <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '20px', color: '#475569', lineHeight: '1.6' }}>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Click on <strong>Create New</strong> to start a new Supplier Quotation.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Select the <strong>Supplier</strong> and enter their reference Quotation Number.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Add the quoted items, quantities, and rates in the Items Details section.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Apply any relevant taxes, charges, or discounts.</li>
              <li style={{ marginBottom: '12px', paddingLeft: '8px' }}>Review the calculated totals and click <strong>Save</strong> to record the document.</li>
            </ol>
          </div>

          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#sq-field-breakdown">Complete Field Breakdown</a></li>
              <li><a href="#sq-workflow">Workflow & Usage</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  }
});

const searchIndex = {
  introduction: [
    'KyleCRM is business management software that helps companies stay on top of their operations, whether it\'s tracking leads, managing customers, handling sales, or keeping your data organized.',
    'Most CRMs are clunky, expensive, and a headache to customize. KyleCRM is different. It is built to be flexible.',
    'Keep track of the sales pipeline and active deals. Track all quotes and sales orders.',
    'Know what opportunities are available and their status. Identify and track your key performance indicators.',
    'Manage sales team performance. Assign tasks and follow up on them.',
    'Maintain a database of all your customers, leads, and contacts. Prepare professional quotations.',
    'Analyze data and view metrics using Reports. Schedule and track follow-ups and meetings using Calendar.',
    'React & Vite: A modern, lightning-fast frontend framework. FastAPI: A high performance, scalable backend framework.',
  ],
  leads: [
    'The Leads module is your central hub for managing potential customers who have shown interest but haven\'t yet transacted with your business.',
    'Series: Auto-generated ID series for the lead. First, Middle, Last Name: The full name of the lead contact person.',
    'Salutation and Gender: Title (Mr, Miss) and Gender (Male, Female). Selecting Gender automatically updates Salutation.',
    'Lead Owner: The specific Sales Person or User assigned to manage this lead.',
    'Status: Tracks the lifecycle of the lead. Options: Lead, Open, Replied, Opportunity, Quotation, Lost Quotation, Interested, Converted, Do Not Contact.',
    'Lead Category and Type: Category (Individual, Corporate) and Type (Client, Channel Partner, Consultant).',
    'Request Type and Source: What they asked for (Product Enquiry) and where they came from (Ad, Referral).',
    'Organization Name: The name of the lead\'s company or business.',
    'Annual Revenue and Currency: The yearly revenue of their company and their preferred currency.',
    'Territory: The geographical territory this lead belongs to.',
    'Industry: The specific industry sector they operate in.',
    'No of Employees: Company size (e.g., 1-10, 51-200, 1000+). Market Segment: Specific market segment.',
    'Address Details: Address Line 1, Line 2, and Landmark for physical location.',
    'City, State and Country: Geographic location. Selecting UAE changes State to Emirate.',
    'Primary Contact: Preferred communication method (Email, Mobile No, Phone, WhatsApp).',
    'Phone and Mobile: Mobile No, Landline Phone, and Phone Extension.',
    'Email and WhatsApp: Email address and WhatsApp number for direct messaging.',
    'Qualification Details: Qualification Status (Qualified, Unqualified), Qualified By, and Qualified On.',
    'Campaign Name: The marketing campaign that brought in this lead.',
    'Creating a New Lead: From the left sidebar menu, click on Leads. Click the + Add Lead button at the top right.',
    'Using Advanced Search and Filters: Search instantly by typing in the ID, Name, or Organization.',
    'Status Dropdown: Instantly filter the list to show only leads in a specific stage.',
    'Converting a Lead: When a Lead is ready to do business, update their Status to Converted.',
    'Deletion Rules: Only users with Admin or Super Admin roles can delete a lead.',
    'Viewing Rights: Standard users might only see leads assigned directly to them.',
    'Workspace Separation: Super Admins can see an additional Workspace column.',
  ],
  opportunities: [
    'The Opportunities module helps your sales team track qualified leads and existing customers.',
    'While a Lead is an unqualified contact, an Opportunity is a deal in progress.',
    'Series: Auto-generated ID series for the opportunity. Title: A clear, descriptive name for the deal.',
    'Opportunity From: Indicates if the opportunity originated from a Lead or a Customer.',
    'Status: The overarching state of the opportunity (Open, Won, Lost, Paused).',
    'Opportunity Type: Categorizes the deal (Sales, Maintenance, Support).',
    'Sales Stage: The current phase in the pipeline (Prospecting, Qualification, Proposal, Negotiation, Closed Won, Closed Lost).',
    'Probability (%): The likelihood of winning the deal. Usually tied to the Sales Stage.',
    'Expected Revenue and Currency: The estimated monetary value of the deal.',
    'Expected Closing Date: When the deal is projected to be closed.',
    'Loss Reason: If the stage is changed to Closed Lost, you must document the reason (Price, Competition).',
    'Organization Details: Company Name, Industry, Territory, Annual Revenue, and Market Segment.',
    'Contact Details: Contact Person, Job Title, Primary Email, Phone, and WhatsApp.',
    'Pipeline: The sales pipeline this opportunity belongs to.',
    'Opportunity Owner: The primary salesperson managing this deal.',
    'Priority: The urgency or importance of the deal (High, Medium, Low).',
    'Tags and Notes: Internal tags for filtering and private notes regarding the deal.',
    'Creating an Opportunity: Navigate to the Opportunities module. Click the + Add Opportunity button.',
    'Auto-Probability: Certain sales stages may automatically update the Probability percentage.',
    'Mandatory Fields on Loss: If you mark a deal as Closed Lost, providing a Loss Reason becomes mandatory.',
    'Conversion: When a Lead is marked as Converted, an Opportunity is often automatically generated.',
  ],
  quotations: [
    'The Quotations module allows you to create, manage, and send formal price estimates to your prospects and customers.',
    'A Quotation is a formal document provided to a buyer offering goods or services at a stated price.',
    'Header Information: Series, Date, Valid Till, Quotation To, Customer, Opportunity, Order Type.',
    'Pricing & Currency: Currency, Price List, Exchange Rate, Ignore Pricing Rule.',
    'Financials & Taxes: Total Qty, Net Total, Total Taxes, Grand Total, In Words, Tax Category, Disable Rounded Total.',
    'Terms & Additional Info: Payment Terms Template, Terms & Conditions, Incoterm, Shipping Rule.',
    'DocStatus: 0 = Draft (Editable), 1 = Submitted (Final/Locked), 2 = Cancelled.',
    'Amendments: Once submitted, a quotation cannot be edited. It must be Cancelled and Amended.',
  ],
  sales_orders: [
    'Think of a Sales Order as an official agreement between you and your customer.',
    'A Sales Order ensures both you and the customer know exactly what is being sold, how much it costs, and when it will be delivered.',
    'The Quotation Shortcut: If you already sent a Quotation to this customer, just open that Quotation and click Create > Sales Order.',
    'General Details: Customer, Current Date, Delivery Date, Order Type, Series.',
    'Accounting & Pricing: Project & Cost Center, Currency, Price List, Mode of Payment.',
    'Taxes & Terms: Tax Category / Template, Advance Paid, Payment Terms Template, Terms & Conditions.',
    'Draft: The order is saved but not official. You can erase and rewrite anything without any issues.',
    'Submitted: The order is locked and official.',
    'Cancelled: If the customer changes their mind, you can hit Cancel to void the order.',
    'Amendments: To fix a mistake on a Submitted order, Cancel it first. A new Amend button will appear.'
  ],
  delivery_notes: [
    'A Delivery Note is a document that accompanies a shipment of goods.',
    'General Details: Series, Customer, Date & Posting Time, Is Return.',
    'Accounting & Pricing: Project & Cost Center, Currency, Price List, Ignore Pricing Rule, Group Same Items.',
    'Address & Contact: Customer Address, Shipping Address, Company Address, GSTIN.',
    'Items & Taxes: Set Source Warehouse, Items Table, Tax Category / Template, Additional Discount.',
    'Draft: The delivery note is saved but not official yet. You can edit anything.',
    'Submitted: The delivery note is official, locked, and ready to accompany the shipment.',
    'Cancelled: A voided delivery note.'
  ],
  sales_invoices: [
    'A Sales Invoice is the final bill you send to your customer to request payment.',
    'Sales Order vs. Sales Invoice: A Sales Order is a promise, a Sales Invoice is the actual bill.',
    'Get Data from a Sales Order: Open the customer\'s Sales Order and click Create > Sales Invoice.',
    'General Details: Series, Customer, Company Tax ID, Date & Posting Time, Payment Due Date.',
    'Items & Taxes: Update Stock, Items Table, Tax Category / Template, Sales Taxes Table, Additional Discount.',
    'Payments & Terms: Advance Payments, Loyalty Points, Payment Terms Template, Terms & Conditions.',
    'Submitted: The invoice is official, locked, and ready to be sent to the customer. This updates your accounts.',
    'Payment Statuses: Unpaid, Partially Paid, Paid, Overdue.'
  ],
  customers: [
    'The Customers module allows you to maintain a comprehensive database of all your clients.',
    'Creating a Customer: Go to the Customers module from the main navigation. Click on the Add Customer button.',
    'Fill in the primary details including Name, Email, Phone, and Company.',
    'Edit: Update contact details or addresses as they change over time.',
    'Delete: Remove obsolete records (restricted to Admin roles for security).',
  ],

  users: [
    'The Users & Role Permissions module is the core security architecture of KyleCRM.',
    'Role-Based Access Control (RBAC) framework combined with Owner-Level Restrictions.',
    'Super Admin: Global System Administrator with cross-workspace access.',
    'Admin: Workspace Administrator with full user management and permission rights.',
    'Sales Manager: Pipeline oversight, view team leads, assign deal owners.',
    'Sales Executive / User: Manage assigned leads, owner-restricted editing.',
    'Controlled DocTypes: Lead, Opportunity, User, Company, Campaign, Salutation, Source, Territory, Industry, MarketSegment, Gender, Country, Currency.',
    'Actions: Create, Read, Write, Delete, Submit, Cancel.',
    'Owner Restrictions: read_if_owner, write_if_owner, delete_if_owner, submit_if_owner, cancel_if_owner.',
    'User Details: Status Enabled, Email Address, First Name, Last Name, Mobile Number, Password.',
    'Roles & Permissions: Assigned System Role, Role Permissions Link, PermissionGuard.',
    'More Information: Employee Type, Designation, Country, Location City.',
    'Settings & Localization: Primary Language modal selector, Timezone offset UTC-12 to UTC+14.',
    'Creating a New User: Click + Add User button, enter Email, First Name, assign Role, click Save.',
    'Managing Role Permissions in Bulk: Role Permission Manager modal, set DocType action rights, Save Bulk Permissions.',
    'Suspending User Access: Edit user account, toggle Status Enabled to OFF to revoke access.'
  ],
  dynamic_modules: [
    'Dynamic Modules & Doctypes: Build new Modules, Data Types, and Fields directly from Admin Settings.',
    'Metadata Driven Architecture: Render tables, forms, and database schemas on the fly without writing code.',
    'Modules: Logical groupings (e.g., HR, Asset Management). Doctypes: The specific entities or tables.',
    'Docfields: The properties of a Doctype (e.g., Name, Age). Configure Fields using the Field Manager.',
    'Field Types: Data, Int, Select, Link, JSON.',
    'Data Storage: Custom records are stored in dynamic_documents using PostgreSQL native JSONB.',
  ],
  warehouse: [
    'The Warehouse module allows you to define and manage all your physical and virtual storage locations where inventory is kept.',
    'Warehouse Name, Company, Warehouse Type, Account, Parent Warehouse, Default In-Transit Warehouse.',
    'Contact Information: Email ID, Phone No, and Mobile No.',
    'Address: Physical location details including Address Line 1, Address Line 2, City, State, and PIN code.',
    'Settings: Is Group, Is Rejected Warehouse, Disabled.'
  ],
  uom: [
    'The Unit of Measure (UOM) module is crucial for inventory, sales, and purchasing. It defines how your items are quantified—whether by weight, volume, length, or count.',
    'UOM Name, Short Name & Code, UOM Type, Description.',
    'Role Flags: Is Active, Is Inventory / Sales / Purchase UOM, Is Weight / Volume / Packaging UOM, Allow Fraction.',
    'Advanced Settings: Decimal Precision, Packaging Level, Barcodes (Table), Conversions (Table).'
  ],
  customer_group: [
    'The Customer Group module allows you to classify your customers into logical categories (e.g., Commercial, Retail, Government).',
    'Group Name, Parent Group, Is Group.',
    'Default Settings: Default Price List, Default Payment Terms.',
    'Credit Limits (Table): Company, Credit Limit, Bypass Credit Limit Check.'
  ],
  tax_template: [
    'The Tax Template module helps you define standardized tax categories that can be applied to items, sales orders, and invoices.',
    'Tax Template Name, Description, Is Active.',
    'Workflows: Creating a New Tax Template.'
  ],
  items: [
    'The Items module is the core of your inventory, sales, and purchasing.',
    'Item Group, Item Attribute, Item Code, Item Name, Default UOM.',
    'Is Stock Item, Allow Sales, Allow Purchase.',
    'Creating a New Item, Item Variants, SKU.'
  ],
  suppliers: [
    'The Suppliers module helps you manage the vendors and companies you purchase goods and services from.',
    'Supplier Group, Supplier Name, Default Payment Terms, Contact Details, Primary Address.',
    'Workflows: Creating a New Supplier.'
  ],
  price_list: [
    'The Price List module allows you to maintain different pricing structures for your items.',
    'Price List Name, Currency, Buying, Selling, Price Not UOM Dependent.',
    'Workflows: Creating a New Price List.'
  ],
  payment_entry: [
    'The Payment Entry module allows you to record incoming and outgoing payments.',
    'Payment Type, Party Type, Party, Paid Amount, Mode of Payment, Reference No.',
    'Workflows: Recording a Payment.'
  ],
  sales_return: [
    'The Sales Return (or Credit Note) module is used when a customer returns goods.',
    'Is Return, Return Against, Customer, Items returned.',
    'Workflows: Processing a Sales Return.'
  ],
  accounts_finance: [
    'The Accounts & Finance module is the backbone of your business financial tracking.',
    'Chart of Accounts, Cost Center, Journal Entry.',
    'Workflows: Managing Financials.'
  ],
  sales_support: [
    'The Sales Support module ensures your sales team has the necessary resources.',
    'Sales enablement materials, track pre-sales inquiries.'
  ],
  crm_support: [
    'The CRM Support module helps you manage post-sales customer service and ticketing.',
    'Track customer complaints, service requests, and general inquiries.'
  ],
  projects: [
    'The Projects module allows you to track long-term deliverables and tasks.',
    'Create projects, define milestones, assign tasks, track costs.'
  ],
  hr_employee: [
    'The HR / Employee module is designed to manage your workforce.',
    'Maintain employee records, attendance, leaves, and payroll details.'
  ],
  banking: [
    'The Banking module helps you manage bank accounts and transactions.',
    'Track transactions, bank reconciliations, cash flow.'
  ],
  system_settings: [
    'The System / Settings module provides global configuration options.',
    'Localization, timezone, global defaults, email integrations.'
  ],
  supplier_quotation: [
    'A Supplier Quotation is a formal document received from a supplier showing the prices, discounts, and terms for items or services we want to purchase.',
    'It helps us evaluate and compare prices before creating a Purchase Order.',
    'Series, Date, Valid Till, Supplier, Quotation Number.',
    'Company, Currency, Price List.',
    'Item Code/Name, Quantity (Qty), Rate, Amount.',
    'Taxes & Charges Template, Additional Discount On, Additional Discount Amount / %.',
    'Payment Terms Template, Terms & Conditions.'
  ]
};


const UserDocumentation = () => {
  const [activeTab, setActiveTab] = useState('introduction');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [infoDocModal, setInfoDocModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('docsDarkMode') === 'true');
  const searchRef = useRef(null);

  const [expandedGroups, setExpandedGroups] = useState({
    crm: true,
    features: true,
    users_perm: true,
    manufacturing: false,
    quality: false,
    subcontracting: false,
    projects: false,
    tools: false,
    reports: false,
    help_articles: false,
    support: false,
    data_model: false,
    customization: false,
    configurations: false,
  });

  const toggleGroup = (groupId) => {
    setExpandedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const navTree = [
    {
      id: 'crm',
      label: 'CRM',
      isCategory: true,
      children: [
        { id: 'introduction', label: 'Introduction', isLeaf: true },
        {
          id: 'features',
          label: 'Features',
          isCategory: true,
          children: [
            { id: 'leads', label: 'Lead', isLeaf: true },
            { id: 'opportunities', label: 'Opportunity', isLeaf: true },
            { id: 'quotations', label: 'Quotation', isLeaf: true },
            { id: 'supplier_quotation', label: 'Supplier Quotation', isLeaf: true },
            { id: 'sales_orders', label: 'Sales Order', isLeaf: true },
            { id: 'delivery_notes', label: 'Delivery Note', isLeaf: true },
            { id: 'sales_invoices', label: 'Sales Invoice', isLeaf: true },
            { id: 'customers', label: 'Customer', isLeaf: true },
            { id: 'warehouse', label: 'Warehouse', isLeaf: true },
            { id: 'uom', label: 'UOM', isLeaf: true },
            { id: 'customer_group', label: 'Customer Group', isLeaf: true },
            { id: 'tax_template', label: 'Tax Template', isLeaf: true },
            { id: 'items', label: 'Items & Products', isLeaf: true },
            { id: 'suppliers', label: 'Suppliers', isLeaf: true },
            { id: 'price_list', label: 'Price List', isLeaf: true },
            { id: 'payment_entry', label: 'Payment Entry', isLeaf: true },
            { id: 'sales_return', label: 'Sales Return', isLeaf: true },
            { id: 'accounts_finance', label: 'Accounts & Finance', isLeaf: true },
            { id: 'sales_support', label: 'Sales Support', isLeaf: true },
            { id: 'crm_support', label: 'CRM Support', isLeaf: true },
            { id: 'projects', label: 'Projects', isLeaf: true },
            { id: 'hr_employee', label: 'HR / Employee', isLeaf: true },
            { id: 'banking', label: 'Banking', isLeaf: true },
            { id: 'system_settings', label: 'System / Settings', isLeaf: true },
          ]
        }
      ]
    },
    {
      id: 'users_perm',
      label: 'Users & Permissions',
      isCategory: true,
      children: [
        { id: 'user', label: 'User Management', isLeaf: true },
        { id: 'role_permissions', label: 'Roles & Permissions', isLeaf: true }
      ]
    },
    {
      id: 'admin_settings',
      label: 'Admin Settings',
      isCategory: true,
      children: [
        { id: 'dynamic_modules', label: 'Dynamic Modules & Doctypes', isLeaf: true }
      ]
    }
  ];

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      localStorage.setItem('docsDarkMode', String(!prev));
      return !prev;
    });
  };

  const docsContent = getDocsContent(setInfoDocModal);
  const activeContent = docsContent[activeTab];

  const keys = Object.keys(docsContent);
  const currentIndex = keys.indexOf(activeTab);
  const nextKey = currentIndex < keys.length - 1 ? keys[currentIndex + 1] : null;
  const prevKey = currentIndex > 0 ? keys[currentIndex - 1] : null;

  // Full-text search with snippet extraction
  const getHighlightedSnippet = (text, query) => {
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return null;
    const start = Math.max(0, idx - 40);
    const end = Math.min(text.length, idx + query.length + 80);
    const snippet = (start > 0 ? '...' : '') + text.slice(start, end) + (end < text.length ? '...' : '');
    const parts = snippet.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <mark key={i} style={{ background: '#fde047', color: '#0f172a', borderRadius: '2px', padding: '0 1px' }}>{part}</mark>
        : part
    );
  };

  const searchResults = searchQuery.trim()
    ? keys.flatMap(k => {
      const title = docsContent[k].title;
      const texts = searchIndex[k] || [];
      const q = searchQuery.toLowerCase();
      const matches = [];
      // Title match
      if (title.toLowerCase().includes(q)) {
        matches.push({ key: k, title, snippet: getHighlightedSnippet(title, searchQuery) || title, isTitle: true });
      }
      // Content matches (up to 3 per section)
      let contentCount = 0;
      for (const text of texts) {
        if (contentCount >= 2) break;
        if (text.toLowerCase().includes(q)) {
          matches.push({ key: k, title, snippet: getHighlightedSnippet(text, searchQuery), isTitle: false });
          contentCount++;
        }
      }
      return matches;
    })
    : [];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`docs-container ${darkMode ? 'dark' : ''}`}>
      <style>{`
        /* ── CSS VARIABLES ── */
        .docs-container {
          --bg-main: #f8fafc;
          --bg-sidebar: #ffffff;
          --bg-header: #ffffff;
          --bg-content: #ffffff;
          --bg-nav-active: #e0e7ff;
          --bg-nav-hover: #f1f5f9;
          --bg-search: #f8fafc;
          --bg-search-results: #ffffff;
          --bg-premium-card: #ffffff;
          --bg-toc: #f8fafc;
          --border-color: #e5e7eb;
          --border-light: #f3f4f6;
          --text-primary: #1f2937;
          --text-secondary: #374151;
          --text-muted: #4b5563;
          --text-faint: #9ca3af;
          --text-nav: #4b5563;
          --text-nav-active: #111827;
          --nav-active-color: #111827;
          --toc-link: #4b5563;
          --toc-link-hover: #2563eb;
          --shadow-content: 0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05);
          --toggle-bg: #f1f5f9;
          --toggle-hover: #e2e8f0;
          --toggle-color: #475569;
        }

        .docs-container.dark {
          --bg-main: #0f172a;
          --bg-sidebar: #1e293b;
          --bg-header: #1e293b;
          --bg-content: #1e293b;
          --bg-nav-active: rgba(79, 70, 229, 0.2);
          --bg-nav-hover: rgba(255,255,255,0.05);
          --bg-search: #0f172a;
          --bg-search-results: #1e293b;
          --bg-premium-card: #1f2937;
          --bg-toc: #111827;
          --border-color: #374151;
          --border-light: #4b5563;
          --text-primary: #f9fafb;
          --text-secondary: #f3f4f6;
          --text-muted: #9ca3af;
          --text-faint: #6b7280;
          --text-nav: #9ca3af;
          --text-nav-active: #f9fafb;
          --nav-active-color: #f9fafb;
          --toc-link: #9ca3af;
          --toc-link-hover: #60a5fa;
          --shadow-content: 0 4px 24px rgba(0,0,0,0.3);
          --toggle-bg: rgba(255,255,255,0.08);
          --toggle-hover: rgba(255,255,255,0.15);
          --toggle-color: #94a3b8;
        }

        .docs-container {
          display: flex;
          height: 100vh;
          background-color: var(--bg-main);
          font-family: 'Inter', system-ui, sans-serif;
          color: var(--text-primary);
          transition: background-color 0.3s ease, color 0.3s ease;
        }
        
        .docs-sidebar {
          width: 220px;
          background: var(--bg-sidebar);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          transition: transform 0.3s ease, background 0.3s ease;
          z-index: 50;
          flex-shrink: 0;
        }

        .docs-sidebar-header {
          padding: 14px 16px;
          border-bottom: 1px solid var(--border-color);
          background: var(--bg-sidebar);
          color: var(--text-primary);
        }

        .docs-sidebar-header h1 {
          font-size: 0.95rem;
          font-weight: 700;
          margin: 0;
          letter-spacing: -0.01em;
          color: var(--text-primary);
        }

        .docs-nav {
          padding: 10px 6px;
          overflow-y: auto;
          flex: 1;
        }

        .nav-tree-item {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 5px 8px;
          margin-bottom: 2px;
          border-radius: 6px;
          font-size: 13px;
          color: var(--text-muted);
          cursor: pointer;
          user-select: none;
          transition: background 0.15s ease, color 0.15s ease;
        }

        .nav-tree-item:hover {
          color: var(--text-primary);
          background: var(--bg-nav-hover);
        }

        .nav-tree-item.level-0 {
          font-weight: 500;
          color: var(--text-secondary);
        }

        .nav-tree-item.level-1 {
          padding-left: 20px;
          font-weight: 500;
        }

        .nav-tree-item.level-2 {
          padding-left: 34px;
          font-size: 13px;
          font-weight: 400;
          color: var(--text-muted);
        }

        .nav-tree-item.active {
          background: var(--bg-nav-hover);
          color: var(--text-primary);
          font-weight: 600;
        }

        .nav-tree-item.level-2.active {
          background: #f1f5f9;
          color: #0f172a;
          font-weight: 600;
          border-radius: 6px;
        }

        .docs-container.dark .nav-tree-item.level-2.active {
          background: #334155;
          color: #f8fafc;
        }

        .nav-arrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 14px;
          height: 14px;
          color: var(--text-faint);
          flex-shrink: 0;
        }

        .nav-label {
          flex: 1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .docs-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: var(--bg-main);
          transition: background 0.3s ease;
        }

        .docs-header {
          display: flex;
          align-items: center;
          padding: 16px 32px;
          background: var(--bg-header);
          border-bottom: 1px solid var(--border-color);
          gap: 16px;
          transition: background 0.3s ease;
        }

        .menu-toggle {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .docs-header h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--text-secondary);
          flex-shrink: 0;
        }

        .theme-toggle-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          background: var(--toggle-bg);
          color: var(--toggle-color);
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }

        .theme-toggle-btn:hover {
          background: var(--toggle-hover);
          color: var(--text-primary);
          transform: rotate(15deg);
        }

        .docs-search-wrapper {
          position: relative;
          flex: 1;
          max-width: 480px;
          margin-left: auto;
        }

        .docs-search-input {
          width: 100%;
          height: 40px;
          padding: 0 16px 0 40px;
          border: 1px solid var(--border-color);
          border-radius: 10px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          color: var(--text-primary);
          background: var(--bg-search);
          outline: none;
          transition: all 0.2s;
        }

        .docs-search-input:focus {
          border-color: #099268;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.12);
        }

        .docs-search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }

        .docs-search-results {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          background: var(--bg-search-results);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          box-shadow: 0 16px 40px rgba(0,0,0,0.18);
          z-index: 200;
          overflow: hidden;
          max-height: 480px;
          overflow-y: auto;
        }

        .docs-search-results::-webkit-scrollbar { width: 5px; }
        .docs-search-results::-webkit-scrollbar-track { background: transparent; }
        .docs-search-results::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }

        .docs-search-result-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 12px 16px;
          cursor: pointer;
          border-bottom: 1px solid var(--border-light);
          transition: background 0.15s;
        }

        .docs-search-result-item:last-child {
          border-bottom: none;
        }

        .docs-search-result-item:hover {
          background: var(--bg-nav-hover);
        }

        .search-result-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .search-result-section-tag {
          font-size: 11px;
          font-weight: 500;
          color: #099268;
          background: #ecfdf5;
          border-radius: 4px;
          padding: 1px 6px;
          margin-left: 4px;
        }

        .search-result-snippet {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.5;
        }

        .docs-search-footer {
          padding: 10px 16px;
          font-size: 12px;
          color: var(--text-faint);
          background: var(--bg-toc);
          border-top: 1px solid var(--border-light);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .docs-search-no-result {
          padding: 24px 16px;
          font-size: 14px;
          color: var(--text-faint);
          text-align: center;
        }

        .docs-content-wrapper {
          flex: 1;
          overflow-y: auto;
          padding: 24px 32px;
          transition: background 0.3s ease;
        }

        .docs-content-inner {
          width: 100%;
          max-width: 100%;
          margin: 0;
          background: transparent;
          border: none;
          padding: 0;
          transition: background 0.3s ease;
        }

        .page-title {
          font-size: 2.2rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-top: 0;
          margin-bottom: 32px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
        }

        .content-with-toc {
          display: flex;
          gap: 28px;
          align-items: flex-start;
        }

        .main-text {
          flex: 1;
          min-width: 0;
        }

        .toc-sidebar {
          width: 190px;
          flex-shrink: 0;
          position: sticky;
          top: 24px;
          background: transparent;
          border-radius: 0;
          padding: 0;
        }

        .toc-title {
          font-size: 13px;
          font-weight: 700;
          text-transform: none;
          letter-spacing: 0;
          color: var(--text-primary);
          margin: 0 0 12px 0;
        }

        .toc-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .toc-list li {
          margin-bottom: 8px;
        }

        .toc-list a {
          font-size: 13px;
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 400;
          line-height: 1.5;
          display: block;
          transition: color 0.15s ease;
        }

        .toc-list a:hover {
          color: #099268;
        }

        .doc-section h2 {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-top: 40px;
          margin-bottom: 16px;
        }

        .main-text > h2:first-child {
          margin-top: 0;
        }

        .doc-section h3 {
          font-size: 1.1rem;
          font-weight: 600;
          color: var(--text-secondary);
          margin-top: 28px;
          margin-bottom: 12px;
        }

        .doc-section p {
          color: var(--text-muted);
          line-height: 1.75;
          margin-bottom: 16px;
        }

        .styled-list {
          list-style: disc;
          padding-left: 20px;
          color: var(--text-muted);
          line-height: 1.75;
          margin-bottom: 16px;
        }

        .styled-list li {
          margin-bottom: 8px;
        }

        .styled-list strong {
          color: var(--text-secondary);
          font-weight: 600;
        }

        .premium-card {
          background: var(--bg-premium-card);
          border: 1px solid var(--border-color);
          padding: 20px;
          border-radius: 6px;
          margin: 24px 0;
          transition: background 0.3s ease;
        }

        .premium-card h3 {
          margin-top: 0;
          color: var(--text-secondary);
        }

        .image-container {
          margin: 40px 0;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          background: #f8fafc;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }

        .screenshot-img {
          width: 100%;
          display: block;
          height: auto;
        }

        .image-caption {
          text-align: center;
          font-size: 0.85rem !important;
          color: #64748b !important;
          padding: 12px;
          margin: 0 !important;
          background: #ffffff;
          border-top: 1px solid #e2e8f0;
        }

        @media (max-width: 1024px) {
          .content-with-toc {
            flex-direction: column;
          }
          .toc-sidebar {
            width: 100%;
            position: static;
            margin-top: 40px;
            border-top: 1px solid #e2e8f0;
            padding-top: 24px;
          }
        }

        /* Typography & Elements */
        .doc-section h2 {
          font-size: 1.8rem;
          font-weight: 700;
          color: #0f172a;
          margin-top: 0;
          margin-bottom: 24px;
        }

        .doc-section h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #334155;
          margin-top: 32px;
          margin-bottom: 16px;
        }

        .doc-section p {
          font-size: 1rem;
          line-height: 1.7;
          color: #475569;
          margin-bottom: 20px;
        }

        .styled-list {
          list-style: none;
          padding-left: 0;
        }

        .styled-list li {
          position: relative;
          padding-left: 28px;
          margin-bottom: 12px;
          font-size: 1rem;
          line-height: 1.6;
          color: #475569;
        }

        .styled-list li::before {
          content: '•';
          position: absolute;
          left: 8px;
          color: #6366f1;
          font-size: 1.5rem;
          line-height: 1;
          top: -2px;
        }

        .alert-box {
          display: flex;
          align-items: flex-start;
          padding: 16px 20px;
          border-radius: 12px;
          margin-top: 24px;
        }

        .alert-box.info-box {
          background-color: #eff6ff;
          border: 1px solid #bfdbfe;
          color: #1e40af;
        }

        .alert-box p {
          margin: 0;
          color: inherit;
        }

        .alert-icon {
          margin-right: 12px;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .premium-card {
          background: linear-gradient(145deg, #f8fafc, #f1f5f9);
          border: 1px solid #e2e8f0;
          padding: 24px;
          border-radius: 12px;
          margin: 24px 0;
        }

        .premium-card h3 {
          margin-top: 0;
        }

        @media (max-width: 768px) {
          .docs-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            bottom: 0;
            transform: translateX(-100%);
          }
          .docs-sidebar.open {
            transform: translateX(0);
          }
          .menu-toggle {
            display: block;
          }
          .docs-content-wrapper {
            padding: 20px;
          }
          .docs-content-inner {
            padding: 24px;
          }
        }
      `}</style>



      {/* Sidebar */}
      <div className={`docs-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="docs-sidebar-header">
          <h1>ERPNext Documentation</h1>
        </div>
        <div className="docs-nav">
          {navTree.map(item => {
            const isExp = expandedGroups[item.id];
            const hasChildren = item.children && item.children.length > 0;
            return (
              <div key={item.id} className="nav-tree-group">
                <div
                  className={`nav-tree-item level-0 ${hasChildren ? 'has-children' : ''}`}
                  onClick={() => {
                    if (hasChildren) toggleGroup(item.id);
                    else if (docsContent[item.id]) {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }
                  }}
                >
                  <span className="nav-arrow">
                    {hasChildren ? (isExp ? <ChevronDown size={12} /> : <ChevronRight size={12} />) : null}
                  </span>
                  <span className="nav-label">{item.label}</span>
                </div>

                {hasChildren && isExp && (
                  <div className="nav-tree-children">
                    {item.children.map(child => {
                      const childIsExp = expandedGroups[child.id];
                      const childHasChildren = child.children && child.children.length > 0;
                      const isChildActive = activeTab === child.id;

                      return (
                        <div key={child.id} className="nav-tree-subgroup">
                          <div
                            className={`nav-tree-item level-1 ${childHasChildren ? 'has-children' : ''} ${isChildActive ? 'active' : ''}`}
                            onClick={() => {
                              if (childHasChildren) toggleGroup(child.id);
                              else if (docsContent[child.id]) {
                                setActiveTab(child.id);
                                setSidebarOpen(false);
                              }
                            }}
                          >
                            <span className="nav-arrow">
                              {childHasChildren ? (childIsExp ? <ChevronDown size={12} /> : <ChevronRight size={12} />) : null}
                            </span>
                            <span className="nav-label">{child.label}</span>
                          </div>

                          {childHasChildren && childIsExp && (
                            <div className="nav-tree-subchildren">
                              {child.children.map(subChild => {
                                const isSubActive = activeTab === subChild.id;
                                return (
                                  <div
                                    key={subChild.id}
                                    className={`nav-tree-item level-2 ${isSubActive ? 'active' : ''}`}
                                    onClick={() => {
                                      if (docsContent[subChild.id]) {
                                        setActiveTab(subChild.id);
                                        setSidebarOpen(false);
                                      }
                                    }}
                                  >
                                    <span className="nav-label">{subChild.label}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="docs-main">
        <div className="docs-header">
          <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h2>{activeContent.icon} {activeContent.title}</h2>

          {/* Search Bar */}
          <div className="docs-search-wrapper" ref={searchRef}>
            <Search size={16} className="docs-search-icon" />
            <input
              className="docs-search-input"
              type="text"
              placeholder="Search documentation..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
            />
            {searchOpen && searchQuery.trim() && (
              <div className="docs-search-results">
                {searchResults.length > 0 ? (
                  <>
                    {searchResults.map((result, i) => (
                      <div
                        key={i}
                        className="docs-search-result-item"
                        onClick={() => {
                          setActiveTab(result.key);
                          setSearchQuery('');
                          setSearchOpen(false);
                        }}
                      >
                        <div className="search-result-title">
                          {docsContent[result.key].icon}
                          {result.title}
                          {!result.isTitle && (
                            <span className="search-result-section-tag">{docsContent[result.key].title}</span>
                          )}
                        </div>
                        {!result.isTitle && (
                          <div className="search-result-snippet">{result.snippet}</div>
                        )}
                      </div>
                    ))}
                    <div className="docs-search-footer">
                      <span>↵ to select &nbsp;&nbsp; ↑↓ to navigate</span>
                      <span>{searchResults.length} result{searchResults.length !== 1 ? 's' : ''}</span>
                    </div>
                  </>
                ) : (
                  <div className="docs-search-no-result">No results found for "{searchQuery}"</div>
                )}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button className="theme-toggle-btn" onClick={toggleDarkMode} title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className="docs-content-wrapper">
          <div className="docs-content-inner">
            {activeContent.content}

            <div className="page-navigation" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', paddingTop: '24px', borderTop: '1px solid #e2e8f0' }}>
              {prevKey ? (
                <button
                  onClick={() => setActiveTab(prevKey)}
                  style={{ display: 'flex', alignItems: 'center', padding: '12px 20px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', color: '#475569', fontWeight: 600, transition: 'all 0.2s' }}
                  onMouseOver={(e) => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                  onMouseOut={(e) => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                >
                  &larr; {docsContent[prevKey].title}
                </button>
              ) : <div></div>}

              {nextKey ? (
                <button
                  onClick={() => setActiveTab(nextKey)}
                  style={{ display: 'flex', alignItems: 'center', padding: '12px 24px', background: '#099268', border: 'none', borderRadius: '8px', cursor: 'pointer', color: '#ffffff', fontWeight: 600, transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(9, 146, 104, 0.2)' }}
                  onMouseOver={(e) => { e.currentTarget.style.background = '#059669'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.background = '#099268'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  {docsContent[nextKey].title} &rarr;
                </button>
              ) : <div></div>}
            </div>
          </div>
        </div>
      </div>

      {infoDocModal && (
        <div className="modal-overlay" onClick={() => setInfoDocModal(null)} style={{ zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 14, 30, 0.35)', backdropFilter: 'blur(8px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '12px', width: '400px', maxWidth: '90vw', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>{infoDocModal.title}</h4>
              <button onClick={() => setInfoDocModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
            </div>
            <div style={{ padding: '20px' }}>
              <div style={{ marginBottom: '16px' }}>
                <h5 style={{ margin: '0 0 8px 0', color: '#475569', fontSize: '13px', textTransform: 'uppercase' }}>Selected Value</h5>
                <div style={{ fontSize: '16px', fontWeight: '500', color: '#0f172a' }}>{infoDocModal.value}</div>
              </div>
              <div style={{ background: '#f1f5f9', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <h5 style={{ margin: '0 0 12px 0', color: '#475569', fontSize: '13px', textTransform: 'uppercase' }}>Record Details (Mock)</h5>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {Object.entries(infoDocModal.record).map(([key, val]) => (
                    <div key={key} style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '12px', color: '#64748b', textTransform: 'capitalize' }}>{key}</span>
                      <span style={{ fontSize: '14px', color: '#1e293b' }}>{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ padding: '16px 20px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setInfoDocModal(null)} style={{ padding: '8px 16px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 500, cursor: 'pointer' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDocumentation;