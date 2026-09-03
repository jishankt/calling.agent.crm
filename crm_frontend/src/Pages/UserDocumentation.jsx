import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, Users, DollarSign, Target, Settings, ChevronRight, ChevronDown, Menu, X, Info, UserPlus, ExternalLink, Search, Moon, Sun, FileText, ShoppingCart, Receipt, Truck, Warehouse as WarehouseIcon, Ruler, Package, CreditCard, Undo2, Landmark, Headphones, LifeBuoy, Briefcase, UserCircle, Banknote, Building2, Megaphone, MapPin, Calendar, Contact } from 'lucide-react';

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
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Main Information</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Series:</strong> Auto-generated ID series for the lead (e.g., CRM-LEAD-.YYYY.-). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>First, Middle, Last Name:</strong> The full name of the lead contact person. <em>(First Name Mandatory)</em></li>
                  <li><strong>Salutation <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Salutation Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Professional Titles', exampleText: 'Using correct salutations like "Dr." or "Prof." shows respect in professional communications.', record: { 'Salutation Name': 'The actual title prefix (e.g., Mr, Mrs, Ms, Dr, Prof).', 'Description': 'Optional context for when this salutation is appropriate.' } })} /> :</strong> Title (e.g., Mr, Miss).</li>
                  <li><strong>Gender <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Gender Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Automated Salutations', exampleText: 'Selecting a Gender (like Female) can automatically map to a standard Salutation (like Ms. or Mrs.) based on configuration.', record: { 'Gender Name': 'The classification (e.g., Male, Female, Other).', 'Description': 'Any additional notes regarding gender policies.' } })} /> :</strong> Gender (Male, Female). Selecting Gender automatically updates Salutation.</li>
                  <li><strong>Job Title:</strong> The contact's designation within their company.</li>
                  <li><strong>Lead Owner <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'User (Lead Owner) Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Sales Team Assignment', exampleText: 'Suppose you have a Sales Executive named John Doe. You create a User profile for him. When a new Lead from his territory comes in, you assign John as the Lead Owner. Now, John will receive notifications for this lead, and his performance can be tracked through sales reports.', record: { 'First Name & Last Name': "The user's real name.", 'Email Address': 'Used for login and notifications. Must be unique.', 'Role / Designation': "The user's position (e.g., Sales Rep, Manager). Controls access permissions.", 'Contact Number': 'Direct phone number for the user.', 'Department': 'The business unit the user belongs to.', 'Active Status': 'Only active users can log in and be assigned to records.', 'Assigned Territory': 'Default territory this user manages.' } })} /> :</strong> The specific Sales Person or User assigned to manage this lead.</li>
                  <li><strong>Status <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Lead Status Overview', value: 'Lifecycle Breakdown', exampleTitle: 'Real-world Example: Lead Progression', exampleText: 'A lead typically starts as "Open". Once you send an email, it becomes "Replied". If they ask for pricing, you issue a "Quotation". If they decide to buy, it becomes "Converted". If they stop responding, it becomes "Do Not Contact".', record: { 'Open': 'Newly created lead, no action taken yet.', 'Replied': 'Initial contact has been established.', 'Opportunity': 'Lead has shown strong interest.', 'Converted': 'Lead has become a paying Customer.', 'Do Not Contact': 'Lead explicitly asked to be removed from lists.' } })} /> :</strong> Tracks the lifecycle of the lead. <em style={{ color: '#ef4444' }}>(Mandatory)</em><br /><span style={{ color: '#64748b', fontSize: '13px' }}>Options: Lead, Open, Replied, Opportunity, Quotation, Lost Quotation, Interested, Converted, Do Not Contact</span></li>
                  <li><strong>Lead Category <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Lead Category Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: B2B vs B2C', exampleText: 'Classifying a lead as "Corporate" versus "Individual" allows you to run different sales strategies and assign them to specialized sales teams.', record: { 'Category Name': 'The name of the category (e.g., Corporate, Individual, Government).', 'Description': 'Detailed notes about what constitutes this category.' } })} /> :</strong> Broad classification (e.g., Individual, Corporate).</li>
                  <li><strong>Lead Type <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Lead Type Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Channel Management', exampleText: 'Identifying a lead as a "Channel Partner" rather than a "Client" helps tailor partnership agreements and commission structures.', record: { 'Type Name': 'The specific relationship type (e.g., Client, Channel Partner, Consultant).', 'Description': 'Detailed definition of this lead type.' } })} /> :</strong> Specific relationship type (e.g., Client, Consultant).</li>
                  <li><strong>Request Type <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Request Type Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Identifying Intent', exampleText: 'If a lead fills out a contact form asking about pricing, the Request Type would be "Product Enquiry". This helps sales teams prioritize leads based on their immediate needs.', record: { 'Request Type Name': 'The category of intent (e.g., Product Enquiry, Support, Demo Request).', 'Description': 'Guidelines on what constitutes this specific request type.' } })} /> :</strong> What they asked for (e.g., Product Enquiry, Support).</li>
                  <li><strong>Source <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Source Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Marketing Attribution', exampleText: 'If a lead comes in after clicking a Facebook Ad, the Source would be "Facebook Ad". This helps calculate marketing ROI.', record: { 'Source Name': 'The origin channel (e.g., Word of Mouth, Cold Calling, LinkedIn, Google Ads).', 'Source Type': 'Broader category (e.g., Social Media, Direct, Organic Search).', 'Description': 'Specific details about this acquisition channel.' } })} /> :</strong> Where the lead came from (e.g. Ad, Referral).</li>
                  <li><strong>Date & Next Follow-Up:</strong> Date of lead creation and the scheduled date for the next follow-up.</li>
                  <li><strong>Estimated Value:</strong> The potential monetary value this lead could bring.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Organization</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Organization Name:</strong> The name of the lead's company or business.</li>
                  <li><strong>Annual Revenue:</strong> The yearly revenue of their company.</li>
                  <li><strong>Currency <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Currency Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Multi-Currency Tracking', exampleText: 'If your business is in India (INR) but this lead is from the US, you can set their Currency to USD. This helps in accurate financial reporting and quoting.', record: { 'Currency Name': 'The standard 3-letter code for the currency (e.g., USD, EUR, INR).', 'Symbol': 'The visual symbol used for the currency (e.g., $, €, ₹).', 'Fraction': 'The sub-unit name of the currency (e.g., Cents, Paise).', 'Fraction Units': 'How many fractions make up one full unit (typically 100).', 'Smallest Currency Fraction Value': 'The minimum decimal value allowed (e.g., 0.01).', 'Number Format': 'The formatting rule for displaying amounts (e.g., "#,###.##").', 'Active': 'Whether this currency is currently active and allowed in transactions.' } })} /> :</strong> Their preferred currency (e.g., USD, INR).</li>
                  <li><strong>Company <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Company Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Multi-Company Setup', exampleText: 'If your organization operates "Tech Solutions LLC" and "Marketing Pro Inc" under the same CRM, you can link this Lead specifically to "Tech Solutions LLC". All accounting and reporting for this lead will be tied to that specific company.', record: { 'Company Name': 'The registered name of your business entity.', 'Abbreviation': 'A short code used in naming documents (e.g., TSL).', 'Default Currency': 'The primary currency used for accounting by this company.', 'Chart of Accounts': 'The financial structure for tracking income and expenses.', 'Tax ID / Registration': 'Official tax or company registration numbers.', 'Default Letter Head': 'The default branding used when printing documents for this company.', 'Addresses & Contacts': 'The official headquarters and key contacts for the company.' } })} /> :</strong> The internal company or business unit this lead is assigned to.</li>
                  <li><strong>Territory <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Territory Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: State & District Hierarchy', exampleText: 'Imagine your company operates across India. You can create "India" as a Group territory. Under it, you create "Kerala" as a Group territory. Finally, you create "Ernakulam" as a standard territory (not a group) and assign a Sales Manager to it with specific targets. When creating a Lead from Kochi, you link them to the "Ernakulam" territory.', record: { 'Territory Name': 'A unique identifier for the geographical region (e.g., "North America", "Kerala South"). Mandatory.', 'Parent Territory': 'Used to build a hierarchy. For example, "Kerala South" can have "Kerala" as its parent territory.', 'Is Group': 'Check this box if the territory will have sub-territories beneath it. Group territories cannot be directly assigned to leads.', 'Country': 'The nation this territory resides in. Selecting a country may restrict state/region choices. Mandatory.', 'Territory Manager': 'The designated Sales Manager responsible for all operations, leads, and quotas within this territory.', 'Sales Targets (Item Group)': 'You can define specific sales targets for different product categories within this territory.', 'Target Fiscal Year': 'The financial year for which the sales targets are applicable.', 'Target Quantity': 'The number of units the territory manager is expected to sell in the specified fiscal year.', 'Target Amount': 'The total revenue goal for this territory in the specified fiscal year.', 'Reporting & Analytics': 'Leads, Opportunities, and Sales Orders are grouped by territory in the analytics dashboards.', 'Security & Permissions': 'Users can be restricted to only view and manage records that fall within their assigned territories.' } })} /> :</strong> The geographical territory this lead belongs to.</li>
                  <li><strong>Industry <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Industry Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: B2B Segmentation', exampleText: 'If you sell CRM software, you might want to know which industries buy from you the most. You create Industries like "Technology", "Healthcare", and "Finance". When creating a Lead, you select "Technology". Later, you can run reports to see that 60% of your revenue comes from the Technology sector.', record: { 'Industry Name': 'The name of the business sector (e.g., Healthcare, Manufacturing). Mandatory.', 'Industry Group / Parent': 'Used for hierarchy. For example, "Software" can be under the "Technology" group.', 'Description': 'A brief note about what this industry covers.', 'Is Group': 'Check this if you plan to add sub-industries under this one.' } })} /> :</strong> The specific industry sector they operate in.</li>
                  <li><strong>No of Employees:</strong> Company size (e.g., 1-10, 51-200, 1000+).</li>
                  <li><strong>Market Segment <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Market Segment Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Targeting Strategy', exampleText: 'If you sell both accessible and premium software, you can tag leads with "SMB" (Small-Medium Business) or "Enterprise". This allows your sales team to prioritize larger Enterprise deals.', record: { 'Market Segment Name': 'The target market slice (e.g., SMB, Enterprise, Public Sector).', 'Description': 'Criteria used to define who falls into this segment.' } })} /> :</strong> Specific market segment they target (e.g., Enterprise, SMB).</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Address & Location</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Address Details <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Address Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Multiple Addresses', exampleText: 'A Lead might have a Corporate Office and a separate Factory location. You can create multiple Address records for a single Lead, marking one as the Billing Address and the other as the Shipping Address.', record: { 'Address Title': 'A recognizable name for this address (e.g., "HQ", "Mumbai Branch").', 'Address Type': 'Categorization such as Billing, Shipping, Office, Plant, or Postal.', 'Address Lines': 'Detailed street address, building, and apartment number.', 'City, State, Country & PIN': 'Geographical locators. Selecting Country often filters the available States.', 'Contact Details': 'Specific Email, Phone, or Fax tied to this particular branch.', 'Linked Records': 'An address can be dynamically linked to Leads, Customers, or Suppliers.' } })} /> :</strong> Address Line 1, Line 2, and Landmark for physical location.</li>
                  <li><strong>City & Postal Code:</strong> Geographic city location and ZIP/postal code.</li>
                  <li><strong>State / Province <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'State / Province Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Dynamic Filtering', exampleText: 'When a user selects a Country like "United Arab Emirates", the State field will automatically show a dropdown of Emirates (like Dubai, Abu Dhabi). This ensures valid addresses.', record: { 'State Name': 'The official name of the state, province, or emirate (e.g., California, Kerala, Dubai).', 'Country': 'The parent country this state belongs to. Mandatory for linking.', 'Custom Code': 'Optional short code for the state (e.g., CA, KL).' } })} /> :</strong> Geographic state or province. Selecting a Country dynamically filters the available States.</li>
                  <li><strong>Country <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Country Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Global Operations', exampleText: 'Countries dictate default date formats, timezones, and valid states. Selecting a Country automatically updates these region-specific settings across the CRM.', record: { 'Country Name': 'The official name of the country (e.g., United States, India).', 'Code': 'The standard ISO 2-letter or 3-letter country code.', 'Date & Time Format': 'Default formatting rules for dates and times specific to this country.', 'Time Zones': 'Supported time zones within the country for scheduling.' } })} /> :</strong> The highest level geographical location. Dictates available states and regional settings.</li>
                  <li><strong>Address Type:</strong> Categorizes the address (e.g., Office, Home, Billing).</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>4. Contact Information</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Primary Contact:</strong> Preferred communication method (Email, Mobile No, Phone, WhatsApp).</li>
                  <li><strong>Phone & Mobile:</strong> Mobile No, Landline Phone, and Phone Extension.</li>
                  <li><strong>Email & WhatsApp:</strong> Email address and WhatsApp number for direct messaging.</li>
                  <li><strong>Fax:</strong> The fax number for the lead.</li>
                  <li><strong>Website:</strong> The lead's company website URL.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>5. Qualification & Settings</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Qualification Details:</strong> Qualification Status (e.g., Qualified, Unqualified), Qualified By (User), and Qualified On (Date).</li>
                  <li><strong>Campaign Name <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Marketing Campaign Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: ROI Tracking', exampleText: 'You run a "Summer 2024 Social Media Promo" campaign with a budget of $5,000. You create this Campaign record in the CRM. Any leads generated from those ads are tagged with this Campaign. If 10 leads convert and generate $25,000, the system instantly shows a 5x ROI for this specific campaign.', record: { 'Campaign Name': 'The unique name of the marketing effort. Mandatory.', 'Status': 'Current state (e.g., Planned, Active, Completed, Cancelled).', 'Start Date & End Date': 'The timeframe during which the campaign is running.', 'Campaign Budget': 'The allocated financial budget for running this campaign.', 'Expected Revenue': 'The target revenue this campaign should generate.', 'Expected Leads': 'The target number of new leads.', 'Actual Cost': 'The real amount spent, updated as the campaign progresses.' } })} /> :</strong> The marketing campaign that brought in this lead.</li>
                  <li><strong>Print Language <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Print Language Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Localized Documents', exampleText: 'If a lead is from France, you can set their Print Language to "French". When you generate a Quotation, the system will automatically print the document using French translations.', record: { 'Language Name': 'The language used for printing (e.g., English, French, Arabic).', 'Language Code': 'Standard locale code (e.g., en, fr, ar).' } })} /> :</strong> The preferred language for printing or sending documents to this lead.</li>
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
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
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

            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>What is an Opportunity?</h4>
              <p style={{ margin: 0, lineHeight: '1.6' }}>While a <strong>Lead</strong> is an unqualified contact, an <strong>Opportunity</strong> is a deal in progress. You've verified they have the budget, authority, and need, and now you are actively working to close the sale.</p>
            </div>

            <h2 id="opp-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of every field in the Opportunity form, sourced directly from the database schema.</p>

            {/* Section 1 */}
            <div style={{ marginBottom: '20px' }}>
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
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Corporate Account', exampleText: 'Suppose you are closing a B2B deal with Acme Corp. You create a Customer record for them. All their Quotations, Sales Orders, and Invoices will be linked directly to this Customer profile, giving you a 360-degree view of their purchase history.', record: { 'Customer Name': 'The registered business name of the client.', 'Customer Group': 'Used to classify customers (e.g., Commercial, Non-Profit, Government).', 'Territory': 'Geographical region they operate in.', 'Tax ID': 'Their registered tax identification number for legal billing.', 'Default Price List': 'Which price list automatically applies to their orders.', 'Default Currency': 'Their preferred currency for invoices.', 'Address & Contacts': 'Their billing/shipping addresses and point of contact details.' } })} />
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
            <div style={{ marginBottom: '20px' }}>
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
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Territory Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: State & District Hierarchy', exampleText: 'Imagine your company operates across India. You can create "India" as a Group territory. Under it, you create "Kerala" as a Group territory. Finally, you create "Ernakulam" as a standard territory (not a group) and assign a Sales Manager to it with specific targets. When creating a Lead from Kochi, you link them to the "Ernakulam" territory.', record: { 'Territory Name': 'A unique identifier for the geographical region (e.g., "North America", "Kerala South"). Mandatory.', 'Parent Territory': 'Used to build a hierarchy. For example, "Kerala South" can have "Kerala" as its parent territory.', 'Is Group': 'Check this box if the territory will have sub-territories beneath it. Group territories cannot be directly assigned to leads.', 'Country': 'The nation this territory resides in. Selecting a country may restrict state/region choices. Mandatory.', 'Territory Manager': 'The designated Sales Manager responsible for all operations, leads, and quotas within this territory.', 'Sales Targets (Item Group)': 'You can define specific sales targets for different product categories within this territory.', 'Target Fiscal Year': 'The financial year for which the sales targets are applicable.', 'Target Quantity': 'The number of units the territory manager is expected to sell in the specified fiscal year.', 'Target Amount': 'The total revenue goal for this territory in the specified fiscal year.', 'Reporting & Analytics': 'Leads, Opportunities, and Sales Orders are grouped by territory in the analytics dashboards.', 'Security & Permissions': 'Users can be restricted to only view and manage records that fall within their assigned territories.' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Geographical territory this opportunity falls under (e.g., South India, UAE). Click the icon to see territory details.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 3 */}
            <div style={{ marginBottom: '20px' }}>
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
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Lead Source Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Event Tracking', exampleText: 'You attend a major tech conference. You can create a Lead Source called "Tech Expo 2024". Any contacts you meet there can be tagged with this source. At the end of the year, you can check exactly how much revenue was generated specifically from "Tech Expo 2024".', record: { 'Source Name': 'The name of the channel (e.g., Trade Show, Google Ads, Cold Calling).', 'Source Type': 'Broader categorization like Digital, Traditional, or Referral.', 'Description': 'Internal notes about how this source is managed.' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The channel through which this opportunity was identified (e.g., Advertisement, Referral, Cold Call). Click to see source details.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Opportunity Type
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Opportunity Type Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Deal Categorization', exampleText: 'You can have two opportunity types: "New Business" and "Upsell". When a sales rep talks to an existing customer about upgrading their plan, they create an "Upsell" opportunity. This helps sales directors forecast how much of the pipeline is coming from new vs. existing clients.', record: { 'Type Name': 'The classification of the opportunity (e.g., Sales, Maintenance, Partnership).', 'Description': 'Guidelines on when sales reps should select this type.' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Category of the deal (e.g., Sales, Maintenance, Support, Renewal). Click to see type details.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Opportunity Owner
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'User (Owner) Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Sales Team Assignment', exampleText: 'Suppose you have a Sales Executive named Sarah. You create a User profile for her. When she starts working on a deal, you assign her as the Opportunity Owner. Now, Sarah will receive notifications, and her conversion rate can be tracked through sales reports.', record: { 'First Name & Last Name': "The user's real name.", 'Email Address': 'Used for login and notifications. Must be unique.', 'Role / Designation': "The user's position (e.g., Sales Rep, Manager). Controls access permissions.", 'Contact Number': 'Direct phone number for the user.', 'Department': 'The business unit the user belongs to.', 'Active Status': 'Only active users can log in and be assigned to records.', 'Assigned Territory': 'Default territory this user manages.' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The primary sales user responsible for managing and closing this deal. Click to view the user profile.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Assigned To
                        <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'User (Assigned To) Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Team Collaboration', exampleText: 'An opportunity might be owned by a Senior Sales Rep, but they need help from a Pre-Sales Engineer (e.g., Rahul). Rahul is added to the "Assigned To" field, granting him permission to view and edit the opportunity to upload technical specs.', record: { 'First Name & Last Name': "The user's real name.", 'Email Address': 'Used for login and notifications. Must be unique.', 'Role / Designation': "The user's position (e.g., Sales Rep, Manager). Controls access permissions.", 'Contact Number': 'Direct phone number for the user.', 'Department': 'The business unit the user belongs to.', 'Active Status': 'Only active users can log in and be assigned to records.', 'Assigned Territory': 'Default territory this user manages.' } })} />
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>An additional team member or agent assigned to assist with this opportunity. Click to view the user profile.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 4 */}
            <div style={{ marginBottom: '20px' }}>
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
            <div style={{ marginBottom: '20px' }}>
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
            <div style={{ marginBottom: '24px' }}>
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

            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>What is a Quotation?</h4>
              <p style={{ margin: 0, lineHeight: '1.6' }}>A <strong>Quotation</strong> is a formal document provided to a buyer offering goods or services at a stated price, under specified conditions. Once accepted, it typically becomes a Sales Order.</p>
            </div>

            <h2 id="quotation-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of every field in the Quotation form, sourced directly from the database schema.</p>

            {/* Section 1 */}
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Quotation To <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Quotation To (Lead / Customer)', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Generating a Quote', exampleText: 'If you are sending a quote to a brand new prospect who has not bought anything yet, you select "Lead". If they are an existing client in your database, you select "Customer". This ensures the quote is linked to the correct profile.', record: { 'Link Type': 'Choice between Lead or Customer.', 'Link Name': 'The specific Lead or Customer record.' } })} /></span>, 'Whether this quotation is for a Lead or a Customer.', '✅ Mandatory'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Customer / Lead Name <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Corporate Account', exampleText: 'Suppose you are closing a B2B deal with Acme Corp. You create a Customer record for them. All their Quotations, Sales Orders, and Invoices will be linked directly to this Customer profile, giving you a 360-degree view of their purchase history.', record: { 'Customer Name': 'The registered business name of the client.', 'Customer Group': 'Used to classify customers (e.g., Commercial, Non-Profit, Government).', 'Territory': 'Geographical region they operate in.', 'Tax ID': 'Their registered tax identification number for legal billing.', 'Default Price List': 'Which price list automatically applies to their orders.', 'Default Currency': 'Their preferred currency for invoices.', 'Address & Contacts': 'Their billing/shipping addresses and point of contact details.' } })} /></span>, 'The linked Customer or Lead record.', '✅ Mandatory'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Opportunity <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Opportunity Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Tracking a Deal', exampleText: 'A Lead says they want to buy 50 laptops. You convert that Lead into an Opportunity named "50 Laptops - Q3". You can set the expected closing date and the probability of winning the deal (e.g. 70%). As negotiations progress, you link Quotations to this Opportunity.', record: { 'Opportunity Source': 'Where this deal originated (Lead, Customer, Campaign).', 'Party Name': 'The specific person or business involved.', 'Expected Revenue': 'The total estimated value of the deal.', 'Expected Closing Date': 'When you expect the deal to be finalized.', 'Probability (%)': 'The likelihood of winning the deal.', 'Status': 'Current stage (e.g., Open, Quotation Sent, Converted, Lost).', 'Next Contact By': 'Who needs to follow up and when.' } })} /></span>, 'The associated Opportunity, if this quotation was created from one.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Order Type <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Order Type Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Differentiating Orders', exampleText: 'You can create Order Types like "Product Sale" and "Annual Maintenance Contract (AMC)". When raising a Sales Order for software licenses, you choose "Product Sale". Later, when renewing their support, you choose "AMC". This helps in revenue segmentation.', record: { 'Order Type Name': 'The name of the classification.', 'Description': 'Guidelines on when to use this specific order type.' } })} /></span>, 'The type of order (e.g., Sales, Maintenance).', 'Optional'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Price List <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Price List Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Wholesale vs Retail', exampleText: 'You can create a "Retail (USD)" price list for regular customers and a "Wholesale (USD)" price list for distributors. When you select a Wholesale customer on an order, the system automatically fetches the cheaper Wholesale prices for all items.', record: { 'Price List Name': 'A descriptive name (e.g., Standard Retail 2024).', 'Currency': 'The currency in which prices are listed.', 'Is Buying / Is Selling': 'Check if this price list applies to purchasing from suppliers or selling to customers.', 'Active': 'Whether this price list is currently usable in transactions.' } })} /></span>, 'The selected price list that determines item rates.', 'Optional'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Tax Category / Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Tax Template Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: VAT Application', exampleText: 'Instead of manually adding a 5% VAT line to every invoice, you create a "Standard VAT 5%" Tax Template. When you select this template on an order, the system automatically appends a 5% tax charge to the final total.', record: { 'Template Name': 'A descriptive title (e.g., Standard GST 18%).', 'Tax Type': 'Whether it is an Actual Amount or a Percentage.', 'Account': 'The financial ledger account where this tax is collected.', 'Rate': 'The percentage or exact amount to charge.' } })} /></span>, 'Determines the applicable tax rates.', 'Optional'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Payment Terms Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Payment Terms Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Split Payments', exampleText: 'You can create a "50-50 Split" term. When selected, the invoice automatically breaks down into two payment schedules: 50% due immediately as an advance, and the remaining 50% due 30 days after delivery.', record: { 'Template Name': 'A recognizable name for the term (e.g., Net 30, 50-50 Split).', 'Payment Terms (Portion %)': 'What percentage of the invoice is due at this step.', 'Credit Days': 'How many days after the invoice date this portion is due.' } })} /></span>, 'Template outlining the payment schedule.', 'Optional'],
                    ['Terms & Conditions', 'The specific terms and conditions text for this quote.', 'Optional'],
                    ['Incoterm', 'International Commercial Terms (e.g., FOB, CIF).', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Shipping Rule <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Shipping Rule Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Free Shipping Threshold', exampleText: 'You can create a rule called "Free Shipping > $1000". If the order total is below $1000, it automatically adds a $50 shipping charge. If it is above $1000, the shipping charge becomes $0.', record: { 'Rule Name': 'A clear identifier for the rule.', 'Calculate Based On': 'Can be Fixed Amount, Net Total, or Weight.', 'Shipping Charge': 'The amount added to the invoice.' } })} /></span>, 'Rules applied for shipping charges.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Quotation Owner <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'User (Owner) Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Sales Team Assignment', exampleText: 'Suppose you have a Sales Executive named Sarah. You create a User profile for her. When she starts working on a deal, you assign her as the Owner. Now, Sarah will receive notifications, and her conversion rate can be tracked through sales reports.', record: { 'First Name & Last Name': "The user's real name.", 'Email Address': 'Used for login and notifications. Must be unique.', 'Role / Designation': "The user's position (e.g., Sales Rep, Manager). Controls access permissions.", 'Contact Number': 'Direct phone number for the user.', 'Department': 'The business unit the user belongs to.', 'Active Status': 'Only active users can log in and be assigned to records.', 'Assigned Territory': 'Default territory this user manages.' } })} /></span>, 'The user responsible for this quotation.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Territory <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Territory Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: State & District Hierarchy', exampleText: 'Imagine your company operates across India. You can create "India" as a Group territory. Under it, you create "Kerala" as a Group territory. Finally, you create "Ernakulam" as a standard territory (not a group) and assign a Sales Manager to it with specific targets. When creating a Lead from Kochi, you link them to the "Ernakulam" territory.', record: { 'Territory Name': 'A unique identifier for the geographical region (e.g., "North America", "Kerala South"). Mandatory.', 'Parent Territory': 'Used to build a hierarchy. For example, "Kerala South" can have "Kerala" as its parent territory.', 'Is Group': 'Check this box if the territory will have sub-territories beneath it. Group territories cannot be directly assigned to leads.', 'Country': 'The nation this territory resides in. Selecting a country may restrict state/region choices. Mandatory.', 'Territory Manager': 'The designated Sales Manager responsible for all operations, leads, and quotas within this territory.', 'Sales Targets (Item Group)': 'You can define specific sales targets for different product categories within this territory.', 'Target Fiscal Year': 'The financial year for which the sales targets are applicable.', 'Target Quantity': 'The number of units the territory manager is expected to sell in the specified fiscal year.', 'Target Amount': 'The total revenue goal for this territory in the specified fiscal year.', 'Reporting & Analytics': 'Leads, Opportunities, and Sales Orders are grouped by territory in the analytics dashboards.', 'Security & Permissions': 'Users can be restricted to only view and manage records that fall within their assigned territories.' } })} /></span>, 'Geographical territory linked to this quotation.', 'Optional'],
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

            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>The Quotation Shortcut</h4>
              <p style={{ margin: 0, lineHeight: '1.6' }}>If you already sent a Quotation to this customer, just open that Quotation and click <strong>Create &gt; Sales Order</strong>. The system will magically fill in all the details for you!</p>
            </div>

            <h2 id="so-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of the fields in the Sales Order form.</p>

            {/* Section 1 */}
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Customer <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Corporate Account', exampleText: 'Suppose you are closing a B2B deal with Acme Corp. You create a Customer record for them. All their Quotations, Sales Orders, and Invoices will be linked directly to this Customer profile, giving you a 360-degree view of their purchase history.', record: { 'Customer Name': 'The registered business name of the client.', 'Customer Group': 'Used to classify customers (e.g., Commercial, Non-Profit, Government).', 'Territory': 'Geographical region they operate in.', 'Tax ID': 'Their registered tax identification number for legal billing.', 'Default Price List': 'Which price list automatically applies to their orders.', 'Default Currency': 'Their preferred currency for invoices.', 'Address & Contacts': 'Their billing/shipping addresses and point of contact details.' } })} /></span>, 'Select an existing customer or create a new Customer.', '✅ Mandatory'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Price List <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Price List Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Wholesale vs Retail', exampleText: 'You can create a "Retail (USD)" price list for regular customers and a "Wholesale (USD)" price list for distributors. When you select a Wholesale customer on an order, the system automatically fetches the cheaper Wholesale prices for all items.', record: { 'Price List Name': 'A descriptive name (e.g., Standard Retail 2024).', 'Currency': 'The currency in which prices are listed.', 'Is Buying / Is Selling': 'Check if this price list applies to purchasing from suppliers or selling to customers.', 'Active': 'Whether this price list is currently usable in transactions.' } })} /></span>, 'Apply a specific pricing tier.', 'Optional'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Tax Category / Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Tax Template Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: VAT Application', exampleText: 'Instead of manually adding a 5% VAT line to every invoice, you create a "Standard VAT 5%" Tax Template. When you select this template on an order, the system automatically appends a 5% tax charge to the final total.', record: { 'Template Name': 'A descriptive title (e.g., Standard GST 18%).', 'Tax Type': 'Whether it is an Actual Amount or a Percentage.', 'Account': 'The financial ledger account where this tax is collected.', 'Rate': 'The percentage or exact amount to charge.' } })} /></span>, 'Select a preset template to auto-fill the tax table.', 'Optional'],
                    ['Advance Paid', 'Record any advance money received from the customer.', 'Optional'],
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Payment Terms Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Payment Terms Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Split Payments', exampleText: 'You can create a "50-50 Split" term. When selected, the invoice automatically breaks down into two payment schedules: 50% due immediately as an advance, and the remaining 50% due 30 days after delivery.', record: { 'Template Name': 'A recognizable name for the term (e.g., Net 30, 50-50 Split).', 'Payment Terms (Portion %)': 'What percentage of the invoice is due at this step.', 'Credit Days': 'How many days after the invoice date this portion is due.' } })} /></span>, 'Auto-fills the payment schedule grid.', 'Optional'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Customer <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Corporate Account', exampleText: 'Suppose you are closing a B2B deal with Acme Corp. You create a Customer record for them. All their Quotations, Sales Orders, and Invoices will be linked directly to this Customer profile, giving you a 360-degree view of their purchase history.', record: { 'Customer Name': 'The registered business name of the client.', 'Customer Group': 'Used to classify customers (e.g., Commercial, Non-Profit, Government).', 'Territory': 'Geographical region they operate in.', 'Tax ID': 'Their registered tax identification number for legal billing.', 'Default Price List': 'Which price list automatically applies to their orders.', 'Default Currency': 'Their preferred currency for invoices.', 'Address & Contacts': 'Their billing/shipping addresses and point of contact details.' } })} /></span>, 'Select an existing customer.', '✅ Mandatory'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Price List <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Price List Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Wholesale vs Retail', exampleText: 'You can create a "Retail (USD)" price list for regular customers and a "Wholesale (USD)" price list for distributors. When you select a Wholesale customer on an order, the system automatically fetches the cheaper Wholesale prices for all items.', record: { 'Price List Name': 'A descriptive name (e.g., Standard Retail 2024).', 'Currency': 'The currency in which prices are listed.', 'Is Buying / Is Selling': 'Check if this price list applies to purchasing from suppliers or selling to customers.', 'Active': 'Whether this price list is currently usable in transactions.' } })} /></span>, 'Apply a specific pricing tier.', 'Optional'],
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
            <div style={{ marginBottom: '20px' }}>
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Tax Category / Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Tax Template Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: VAT Application', exampleText: 'Instead of manually adding a 5% VAT line to every invoice, you create a "Standard VAT 5%" Tax Template. When you select this template on an order, the system automatically appends a 5% tax charge to the final total.', record: { 'Template Name': 'A descriptive title (e.g., Standard GST 18%).', 'Tax Type': 'Whether it is an Actual Amount or a Percentage.', 'Account': 'The financial ledger account where this tax is collected.', 'Rate': 'The percentage or exact amount to charge.' } })} /></span>, 'Select a preset template to auto-fill the tax table.', 'Optional'],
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

            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>Sales Order vs. Sales Invoice</h4>
              <p style={{ margin: 0, lineHeight: '1.6' }}>A <em>Sales Order</em> is a promise: "Yes, we will sell you 10 laptops."<br />A <em>Sales Invoice</em> is the actual bill: "We have provided the 10 laptops, please pay $10,000."</p>
            </div>

            <h2 id="si-field-breakdown">Complete Field Breakdown</h2>
            <p>Below is a complete breakdown of the fields in the Sales Invoice form.</p>

            {/* Section 1 */}
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Customer <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Customer Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Corporate Account', exampleText: 'Suppose you are closing a B2B deal with Acme Corp. You create a Customer record for them. All their Quotations, Sales Orders, and Invoices will be linked directly to this Customer profile, giving you a 360-degree view of their purchase history.', record: { 'Customer Name': 'The registered business name of the client.', 'Customer Group': 'Used to classify customers (e.g., Commercial, Non-Profit, Government).', 'Territory': 'Geographical region they operate in.', 'Tax ID': 'Their registered tax identification number for legal billing.', 'Default Price List': 'Which price list automatically applies to their orders.', 'Default Currency': 'Their preferred currency for invoices.', 'Address & Contacts': 'Their billing/shipping addresses and point of contact details.' } })} /></span>, 'Select an existing customer or create a new Customer.', '✅ Mandatory'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Tax Category / Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Tax Template Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: VAT Application', exampleText: 'Instead of manually adding a 5% VAT line to every invoice, you create a "Standard VAT 5%" Tax Template. When you select this template on an order, the system automatically appends a 5% tax charge to the final total.', record: { 'Template Name': 'A descriptive title (e.g., Standard GST 18%).', 'Tax Type': 'Whether it is an Actual Amount or a Percentage.', 'Account': 'The financial ledger account where this tax is collected.', 'Rate': 'The percentage or exact amount to charge.' } })} /></span>, 'Select a preset template to auto-fill the tax table.', 'Optional'],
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
            <div style={{ marginBottom: '20px' }}>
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
                    [<span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Payment Terms Template <ExternalLink size={14} color="#099268" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => setInfoDocModal({ title: 'Payment Terms Module Overview', type: 'fullscreen', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Split Payments', exampleText: 'You can create a "50-50 Split" term. When selected, the invoice automatically breaks down into two payment schedules: 50% due immediately as an advance, and the remaining 50% due 30 days after delivery.', record: { 'Template Name': 'A recognizable name for the term (e.g., Net 30, 50-50 Split).', 'Payment Terms (Portion %)': 'What percentage of the invoice is due at this step.', 'Credit Days': 'How many days after the invoice date this portion is due.' } })} /></span>, 'Auto-fills the payment schedule grid.', 'Optional'],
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
        <h1 className="page-title">Customers Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Customers module is your central hub for managing your clients. It allows you to maintain a comprehensive database of all your clients.</p>

            <h2 id="customer-field-breakdown">Complete Field Breakdown</h2>
            <p>When you add or edit a Customer, you are presented with a detailed form grouped into logical sections. Here is exactly what every field means:</p>

            <div className="field-breakdown-sections">
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Organization Information</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Customer / Organization Name:</strong> The official name of the customer or their company. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Customer Type:</strong> The legal structure of the customer (e.g., Individual, Company, Partnership). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Customer Group <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Customer Group Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Segmentation', exampleText: 'You can group customers into "Commercial" vs "Retail" or "High-Value" vs "Standard". This allows applying bulk pricing rules to an entire group.', record: { 'Group Name': 'The identifier for this customer segment.', 'Parent Group': 'Used to build a nested hierarchy of groups.', 'Default Price List': 'Automatically applies specific pricing to customers in this group.', 'Payment Terms': 'Standard payment terms for this group.' } })} /> :</strong> The classification segment this customer belongs to. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Territory <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Territory Module Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Geographical Assignment', exampleText: 'By linking a customer to the "Kerala South" territory, they will automatically be included in reports and sales forecasts generated for that specific region.', record: { 'Territory Name': 'Geographical region identifier.', 'Territory Manager': 'The primary sales manager for this region.' } })} /> :</strong> The geographical territory this customer belongs to. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Customer Since:</strong> The date when they first became a customer.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Address & Contact</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Customer Primary Address:</strong> Links to an Address record containing their billing/shipping details.</li>
                  <li><strong>Customer Primary Contact:</strong> Links to a Contact record representing the main point of communication.</li>
                  <li><strong>Primary Contact Number:</strong> Direct phone number for immediate contact.</li>
                  <li><strong>Salutation & Gender:</strong> Their title (e.g., Mr, Mrs) and gender for personalized communication.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Tax & Legal Information</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Tax Category <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Tax Category Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: Tax Exemptions', exampleText: 'If a customer is a government entity, you might assign them a "Tax Exempt" category, automatically removing VAT from their invoices.', record: { 'Category Name': 'Name of the tax rule applied (e.g., Standard VAT, Export, Exempt).' } })} /> :</strong> Determines how taxes are calculated for this customer.</li>
                  <li><strong>Tax Registration No / TRN:</strong> Official tax identification number.</li>
                  <li><strong>Trade License Details:</strong> License Number, Issue Date, and Expiry Date.</li>
                  <li><strong>Is Tax Payer?:</strong> A checkbox to indicate if they are registered for tax.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>4. Financial Settings</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Currency:</strong> Their default currency for accounting (e.g., USD, INR).</li>
                  <li><strong>Pricing Type & Price List:</strong> Determines if they use standard pricing or a specific, auto-created custom price list.</li>
                  <li><strong>Payment Terms Template <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Payment Terms Overview', value: 'Complete Field Breakdown', exampleTitle: 'Real-world Example: 50/50 Split', exampleText: 'You can apply a template where 50% is due immediately and 50% is due in 30 days. The system will track these milestones.', record: { 'Template Name': 'Name of the terms (e.g., Net 30, 50% Advance).', 'Payment Schedules': 'Detailed breakdown of due dates and percentages.' } })} /> :</strong> Standard rules for when and how they must pay invoices.</li>
                  <li><strong>Credit Limit:</strong> Maximum outstanding balance allowed before preventing new sales.</li>
                  <li><strong>Bank Accounts:</strong> A table to track their various bank accounts (Bank Name, Account Number, IBAN, SWIFT) and mark a primary account.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>5. CRM & Sales</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Lead Source <ExternalLink size={16} color="#099268" style={{ cursor: 'pointer', verticalAlign: 'middle', marginLeft: '4px' }} onClick={() => setInfoDocModal({ title: 'Source Overview', value: 'Tracking Breakdown', exampleTitle: 'Real-world Example: Marketing Attribution', exampleText: 'If this customer was acquired via a Facebook Ad, recording it helps calculate marketing ROI.', record: { 'Source': 'The origin channel (e.g., Ad, Referral).' } })} /> :</strong> Where the customer originally came from.</li>
                  <li><strong>Sales Stage & Sales Person:</strong> Current state in the sales pipeline and the primary representative assigned.</li>
                  <li><strong>Account Manager:</strong> The person responsible for maintaining the relationship post-sale.</li>
                  <li><strong>Campaign:</strong> The marketing campaign that led to acquiring this customer.</li>
                  <li><strong>Annual Revenue & Employee Count:</strong> Metrics indicating the size of the customer's business.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>6. Documents & KYC</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Document Tracking:</strong> A table to upload and manage KYC documents (Passport, Trade License, MOA).</li>
                  <li><strong>Tracking Details:</strong> For each document, you can track Document Type, Number, Issue/Expiry Dates, Verification Status (Pending, Verified, Rejected), and attach the actual file (PDF/Image).</li>
                </ul>
              </div>
            </div>

            <div className="doc-callout">
              <div className="doc-callout-title">💡 Pro Tip</div>
              <p>Whenever you see a linked field like <strong>Customer Group</strong> or <strong>Territory</strong>, you can type to search existing records or create a new one directly from the dropdown!</p>
            </div>
          </div>
        </div>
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
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 8px 0', color: '#0f172a' }}>Key Security Guarantees</h4>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', lineHeight: '1.6' }}>
                <li style={{ marginBottom: '6px' }}><strong>Authentication:</strong> JWT Token-based secure authentication for all API endpoints.</li>
                <li style={{ marginBottom: '6px' }}><strong>Workspace Isolation:</strong> User accounts are strictly bounded to their assigned company workspace schema.</li>
                <li><strong>Granular Guarding:</strong> Navigation links, buttons, and API routes dynamically enforce assigned role permissions using <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px' }}>PermissionGuard</code>.</li>
              </ul>
            </div>

            <h2 id="system-roles">2. System Role Hierarchy</h2>
            <p>Users in KyleCRM are assigned one or more roles that define their access privileges across the application:</p>

            <div style={{ marginBottom: '20px' }}>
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

            <div style={{ marginBottom: '20px' }}>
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

            <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Contact & Address Details</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '12px' }}>Maintaining accurate contact info helps your logistics and delivery teams know exactly where to go and who to call.</p>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Contact Information:</strong> Email ID, Phone No, and Mobile No for the warehouse manager or the specific location.</li>
                  <li><strong>Address:</strong> Physical location details including Address Line 1, Address Line 2, City, State, and PIN code.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '24px' }}>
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
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Basic Identification</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>UOM Name:</strong> The full name of the unit (e.g., "Kilogram", "Box"). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Short Name & Code:</strong> Standard abbreviations used in reports and invoices (e.g., "Kg", "Bx").</li>
                  <li><strong>UOM Type:</strong> Categorizes the unit (e.g., Weight, Volume, Length, Count).</li>
                  <li><strong>Description:</strong> A brief note about the unit for internal clarity.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Role Flags (Checkboxes)</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '12px' }}>These flags determine where and how this UOM can be used across the CRM:</p>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Is Active:</strong> Indicates if the UOM is currently in use.</li>
                  <li><strong>Is Inventory / Sales / Purchase UOM:</strong> Restricts or allows the UOM to be used in stock counting, selling, or buying respectively.</li>
                  <li><strong>Is Weight / Volume / Packaging UOM:</strong> Defines physical properties, which is important for shipping and packaging calculations.</li>
                  <li><strong>Allow Fraction:</strong> Check this if the unit can be divided (e.g., you can sell 1.5 Kg of sugar, but you cannot sell 1.5 TVs).</li>
                </ul>
              </div>

              <div style={{ marginBottom: '24px' }}>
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
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Basic Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Group Name:</strong> A unique name for the customer group (e.g., "Wholesale"). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Parent Group:</strong> Used to create a hierarchy (e.g., "Government" could be a parent to "Local Govt" and "State Govt").</li>
                  <li><strong>Is Group:</strong> Check this if this group is just a folder/category that contains other sub-groups. If checked, you cannot assign a customer directly to this group.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Default Settings</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '12px' }}>These defaults are automatically fetched when creating a Sales Order or Invoice for a customer in this group.</p>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Default Price List:</strong> Assign a specific price list (e.g., "Wholesale Prices"). This ensures customers in this group always get the correct pricing.</li>
                  <li><strong>Default Payment Terms:</strong> Set standard payment terms (e.g., "Net 30").</li>
                </ul>
              </div>

              <div style={{ marginBottom: '24px' }}>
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
            <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Sales Tax Templates</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>
                  Used when you are selling goods or services to a customer (e.g., Quotations, Sales Orders, Sales Invoices). These templates usually represent <strong>Output Tax</strong> (tax collected from customers that you owe to the government).
                  <br /><br />
                  <em>Example:</em> You might create a template named <strong>"Standard Output VAT 5%"</strong> and set it as the default tax template for your local Customer Groups.
                </p>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Purchase Tax Templates</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>
                  Used when you are buying goods or services from a supplier (e.g., Purchase Orders, Purchase Invoices). These templates usually represent <strong>Input Tax</strong> (tax you paid to suppliers that you can claim back from the government).
                  <br /><br />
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
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Item</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>The actual product or service. Contains pricing, dimensions, tax rates, and inventory details.</p>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Item Group</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>Used to categorize items (e.g., Electronics, Services, Raw Materials). Helps in filtering reports and setting default accounting ledgers.</p>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Item Attribute</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>Used to define variations of an item (e.g., Color, Size). Helps in creating item variants without creating separate independent items.</p>
              </div>
            </div>

            <h2 id="items-fields">Field Breakdown (Item)</h2>
            <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Supplier</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>The individual or company you are buying from. Contains contact details, addresses, and payment terms.</p>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Supplier Group</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>Categorizes suppliers (e.g., Local, Overseas, Hardware, Services). Useful for reporting and defaulting tax templates or payment terms.</p>
              </div>
            </div>

            <h2 id="suppliers-fields">Field Breakdown (Supplier)</h2>
            <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Chart of Accounts</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>The tree structure of all your financial ledgers (Assets, Liabilities, Equity, Income, Expenses). Every transaction ultimately hits these accounts.</p>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Cost Center</h3>
                <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0 }}>Used to track profitability by department, project, or location. Allows you to segment your income and expenses.</p>
              </div>
              <div style={{ marginBottom: '24px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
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
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. General Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Series:</strong> Auto-generated ID series for the quotation (e.g., SQ-.YYYY.-). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Date:</strong> The date the quotation record was created in the system.</li>
                  <li><strong>Valid Till:</strong> The date until which the prices and terms offered by the supplier remain valid.</li>
                  <li><strong>Supplier:</strong> The name of the vendor providing the quotation. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Quotation Number:</strong> The reference or document number provided by the supplier (useful for cross-referencing).</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Accounting & Currency</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Company:</strong> Your company for which this quotation is being recorded.</li>
                  <li><strong>Currency:</strong> The currency in which the supplier has quoted the prices (e.g., AED, USD).</li>
                  <li><strong>Price List:</strong> A specific price list linked to this supplier, if applicable.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Items Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Item Code/Name:</strong> The specific product or service being quoted.</li>
                  <li><strong>Quantity (Qty):</strong> The number of items you intend to purchase.</li>
                  <li><strong>Rate:</strong> The unit price offered by the supplier.</li>
                  <li><strong>Amount:</strong> The total cost for the item row (Calculated as Qty × Rate).</li>
                  <p style={{ marginTop: '10px', fontSize: '13px', color: '#64748b' }}>* Note: The <strong>Total Quantity</strong>, <strong>Subtotal</strong>, <strong>Net Total</strong>, and <strong>Grand Total</strong> are calculated automatically by the system based on the items you enter.</p>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>4. Taxes & Discounts</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Taxes & Charges Template:</strong> A preset template to quickly apply standard tax rules (like VAT 5%) to the quotation.</li>
                  <li><strong>Additional Discount On:</strong> Select whether any extra discount provided by the supplier should be applied on the Grand Total or the Net Total.</li>
                  <li><strong>Additional Discount Amount / %:</strong> The exact monetary value or percentage of the additional discount.</li>
                </ul>
              </div>

              <div style={{ marginBottom: '20px' }}>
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
  },
  report_overview: {
    title: 'Report Builder Overview',
    icon: <FileText size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Report Builder Overview</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <h2 id="report-what">What is the Report Builder?</h2>
            <p>Imagine you have a lot of data in your CRM (like Customers, Leads, or Invoices) and you want to create a custom list or table out of it, exactly the way you want to see it. That is what a Report Builder does. It lets you create custom lists and reports from your data <strong>without any coding knowledge</strong>.</p>

            <h2 id="report-how">How to Create a New Report</h2>
            <div style={{ marginBottom: '24px' }}>
              <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', margin: 0, color: '#475569', lineHeight: '1.8' }}>
                <li>Go to the <strong>Reports</strong> section from the main menu and click on the <strong>+ Add Report</strong> button.</li>
                <li>Give your report a name (For example: <em>"My Custom Sales Report"</em>).</li>
                <li>Select <strong>Report Builder</strong> as the Report Type.</li>
                <li>Choose a <strong>Ref DocType</strong>. (DocType just means the type of data you want to look at. For example, choose "Sales Invoice" if you want to make a report about your invoices).</li>
                <li>Finally, click the <strong>Open Report Builder</strong> button to start designing it!</li>
              </ol>
            </div>

            <h2 id="report-design">How to Design Your Report</h2>
            <p>Once you open the builder, you will see a screen with two main boxes:</p>
            <ul className="styled-list" style={{ marginBottom: '20px' }}>
              <li><strong>Available Fields (Left side):</strong> Think of this as a menu of all possible details you can show (like Customer Name, Date, Total Amount).</li>
              <li><strong>Selected Fields (Right side):</strong> These are the actual columns that will be printed in your final report.</li>
            </ul>

            <div className="alert-box info-box" style={{ padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
              <strong>How it works:</strong>
              <p style={{ marginTop: '8px', lineHeight: '1.6' }}>Using your mouse, simply click and drag a field from the left box and drop it into the right box. If you want to change the order of the columns, just drag the items up or down in the right box! To remove something by mistake, click the 'x' icon next to it.</p>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#report-what">What is it?</a></li>
              <li><a href="#report-how">How to Create</a></li>
              <li><a href="#report-design">How to Design</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  sales_register_reports: {
    title: 'Sales Register',
    icon: <FileText size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Sales Register</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <h2 id="report-types">What is a Sales Register?</h2>
            <p>It is simply a detailed record of all the sales you have made (all your invoices). In KyleCRM, you will find <strong>two different ways</strong> to look at your Sales Register. Here is a simple explanation of what they are and when you should use them:</p>

            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. The Standard Sales Register (Core)</h3>
              <p style={{ margin: '0 0 12px 0', color: '#475569', fontSize: '14px' }}>This is a ready-made, built-in report that the system provides by default.</p>
              <ul className="styled-list" style={{ margin: 0 }}>
                <li><strong>How it looks:</strong> It is very neat. Even if a single invoice has 50 different items inside it, this report will only show <strong>one single line</strong> for that entire invoice.</li>
                <li><strong>When to use it:</strong> Use this when you just want a quick summary. For example, if you want to see the total amount you made this month, or your total tax collected.</li>
              </ul>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. The Custom Sales Register (Report Builder)</h3>
              <p style={{ margin: '0 0 12px 0', color: '#475569', fontSize: '14px' }}>This is a report YOU create using the Report Builder (by choosing 'Sales Invoice' as your data source).</p>
              <ul className="styled-list" style={{ margin: 0 }}>
                <li><strong>How it looks:</strong> This report can be very detailed. If an invoice has 3 different items (like a Pen, a Pencil, and an Eraser), this report will split that single invoice into <strong>3 separate lines</strong> (one line for each item).</li>
                <li><strong>When to use it:</strong> Use this when you want to know <em>exactly</em> what items you sold. For example, if you want to find out how many 'Pens' were sold today across all invoices.</li>
              </ul>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#report-types">Sales Register Types</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  item_group: {
    title: 'Item Group',
    icon: <Package size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Item Group</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Item Group module is used to categorize your Items & Products into a hierarchical structure (e.g., Electronics &gt; Mobile Phones &gt; Smartphones). This is essential for inventory analytics and setting default properties for groups of items.</p>

            <h2 id="item-group-fields">Complete Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div style={{ marginBottom: '20px' }}>
                <ul className="styled-list">
                  <li><strong>Item Group Name:</strong> The unique name of the category (e.g., 'Raw Materials'). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Parent Item Group:</strong> Select the parent category if this is a sub-category. Leave blank for root categories.</li>
                  <li><strong>Is Group:</strong> Check this if the group will have child Item Groups underneath it.</li>
                  <li><strong>Default Warehouse:</strong> Set a default warehouse. Any new item created under this group will automatically inherit this warehouse.</li>
                </ul>
              </div>
            </div>

            <h2 id="item-group-actions">How to Use Item Groups</h2>
            <ul className="styled-list">
              <li><strong>Creating a Group:</strong> Go to 'Item Group' -&gt; Click '+ Add'. Enter the name and optionally select a Parent.</li>
              <li><strong>Filtering Reports:</strong> In Stock Balance or Sales Register reports, you can filter by 'Item Group' to see aggregated data for a whole category.</li>
            </ul>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#item-group-fields">Field Breakdown</a></li>
              <li><a href="#item-group-actions">How to Use</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  supplier_group: {
    title: 'Supplier Group',
    icon: <Users size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Supplier Group</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Supplier Groups allow you to categorize your vendors and suppliers (e.g., Hardware Suppliers, Service Providers, Local Vendors). This makes it easier to analyze your procurement spending.</p>

            <h2 id="supplier-group-fields">Complete Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div style={{ marginBottom: '20px' }}>
                <ul className="styled-list">
                  <li><strong>Supplier Group Name:</strong> The unique name of the vendor category. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Parent Supplier Group:</strong> For hierarchical grouping (e.g., Vendors &gt; Local Vendors).</li>
                  <li><strong>Is Group:</strong> Indicates if this node contains sub-groups.</li>
                  <li><strong>Default Payment Terms Template:</strong> Link a payment term here so all suppliers in this group automatically receive those payment terms.</li>
                </ul>
              </div>
            </div>

            <h2 id="supplier-group-actions">How to Use Supplier Groups</h2>
            <ul className="styled-list">
              <li><strong>Categorization:</strong> When adding a new Supplier, you must select a Supplier Group.</li>
              <li><strong>Analytics:</strong> Use the Accounts Payable report filtered by Supplier Group to see exactly which categories of vendors you owe the most money to.</li>
            </ul>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#supplier-group-fields">Field Breakdown</a></li>
              <li><a href="#supplier-group-actions">How to Use</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  purchase_orders: {
    title: 'Purchase Order',
    icon: <ShoppingCart size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Purchase Order</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>A Purchase Order (PO) is a legally binding document sent to a Supplier indicating your intention to purchase Items at agreed-upon prices.</p>

            <h2 id="po-fields">Complete Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Main Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Series:</strong> Auto-generated ID (e.g., PUR-ORD-YYYY-). <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Supplier:</strong> The vendor you are purchasing from. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Date &amp; Required By:</strong> The date the order is raised, and the date you expect the delivery.</li>
                </ul>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Items Table</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Item Code:</strong> Select the item to purchase. The description and UOM will auto-fetch.</li>
                  <li><strong>Qty &amp; Rate:</strong> How many units you need, and the agreed price per unit.</li>
                  <li><strong>Amount:</strong> Auto-calculated (Qty × Rate).</li>
                  <li><strong>Required By (Row Level):</strong> If specific items have different delivery dates.</li>
                </ul>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>3. Taxes &amp; Financials</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Taxes and Charges Template:</strong> Select a template to automatically apply standard taxes (like VAT or GST).</li>
                  <li><strong>Discount Amount / %:</strong> Apply any negotiated discount on the overall total.</li>
                  <li><strong>Payment Terms Template:</strong> Defines when you will pay the supplier (e.g., 50% Advance, 50% on Delivery).</li>
                </ul>
              </div>
            </div>

            <h2 id="po-actions">Standard Workflow</h2>
            <ul className="styled-list">
              <li><strong>Draft:</strong> Creating and saving the PO. It is not active yet.</li>
              <li><strong>Submit:</strong> Locking the PO. It is now an active commitment to buy.</li>
              <li><strong>Next Steps:</strong> Once Submitted, you can click 'Create &gt; Purchase Receipt' to receive the goods, or 'Create &gt; Purchase Invoice' to book the bill.</li>
            </ul>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#po-fields">Field Breakdown</a></li>
              <li><a href="#po-actions">Workflow</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  purchase_receipts: {
    title: 'Purchase Receipt',
    icon: <Truck size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Purchase Receipt</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>When the supplier delivers the goods, you create a Purchase Receipt (GRN). This document formally updates your inventory and stock valuation.</p>

            <h2 id="pr-fields">Complete Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Main Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Supplier:</strong> The vendor delivering the goods. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Purchase Order:</strong> If linked to a PO, all items and prices will automatically fetch from the order.</li>
                  <li><strong>Supplier Delivery Note:</strong> The reference number from the supplier's physical delivery challan.</li>
                </ul>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Items &amp; Warehousing</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Accepted Warehouse:</strong> Where the received goods will be physically stored. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Rejected Warehouse:</strong> If goods fail quality inspection, they are moved here.</li>
                  <li><strong>Received Qty &amp; Accepted Qty:</strong> The quantity physically received vs what passed inspection.</li>
                  <li><strong>Batch / Serial No:</strong> If the item requires tracking, you must assign batch or serial numbers here.</li>
                </ul>
              </div>
            </div>

            <h2 id="pr-actions">Standard Workflow</h2>
            <ul className="styled-list">
              <li><strong>Inventory Impact:</strong> Submitting a Purchase Receipt instantly increases the stock quantity in the target warehouse.</li>
              <li><strong>Return:</strong> If goods are faulty, you can open the Submitted PR and click 'Create &gt; Return' to generate a Purchase Return.</li>
            </ul>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#pr-fields">Field Breakdown</a></li>
              <li><a href="#pr-actions">Workflow</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  purchase_invoices: {
    title: 'Purchase Invoice',
    icon: <Receipt size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Purchase Invoice</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>A Purchase Invoice is created when you receive the official bill from the supplier. It records your financial liability (Accounts Payable) to them.</p>

            <h2 id="pi-fields">Complete Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>1. Main Details</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Supplier:</strong> The vendor billing you. <em style={{ color: '#ef4444' }}>(Mandatory)</em></li>
                  <li><strong>Supplier Invoice No &amp; Date:</strong> The invoice number and date exactly as written on the vendor's physical bill.</li>
                  <li><strong>Update Stock:</strong> If checked, this invoice will also act as a Purchase Receipt and increase your warehouse stock directly.</li>
                </ul>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>2. Accounting &amp; Taxes</h3>
                <ul className="styled-list" style={{ margin: 0 }}>
                  <li><strong>Credit To:</strong> The Payable account in your Chart of Accounts where this liability is recorded.</li>
                  <li><strong>Expense Account (Item Level):</strong> The specific expense ledger where the cost of the items is booked.</li>
                  <li><strong>Taxes and Charges:</strong> Any additional taxes or shipping costs included in the bill.</li>
                </ul>
              </div>
            </div>

            <h2 id="pi-actions">Standard Workflow</h2>
            <ul className="styled-list">
              <li><strong>Financial Impact:</strong> Submitting a Purchase Invoice updates your General Ledger and increases your Accounts Payable.</li>
              <li><strong>Making a Payment:</strong> From a Submitted invoice, click 'Create &gt; Payment Entry' to record the bank transfer or cash payment to the supplier.</li>
            </ul>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#pi-fields">Field Breakdown</a></li>
              <li><a href="#pi-actions">Workflow</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  warehouse_type: {
    title: 'Warehouse Type',
    icon: <WarehouseIcon size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Warehouse Type</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Warehouse Type module is used to classify your physical or logical warehouses into different categories.</p>

            <h2 id="warehouse-type-fields">Complete Field Breakdown</h2>
            <div className="field-breakdown-sections">
              <div style={{ marginBottom: '20px' }}>
                <ul className="styled-list">
                  <li><strong>Warehouse Type Name:</strong> The unique name of the classification. <em style={{ color: '#ef4444' }}>(Mandatory)</em><br />Examples: 'Retail Store', 'Transit', 'Cold Storage', 'Manufacturing'.</li>
                  <li><strong>Description:</strong> A brief note explaining what kind of goods this warehouse type handles or any special conditions.</li>
                </ul>
              </div>
            </div>

            <h2 id="warehouse-type-actions">How to Use Warehouse Types</h2>
            <ul className="styled-list">
              <li><strong>Assigning Types:</strong> When creating a new Warehouse in the system, you can select its 'Warehouse Type'.</li>
              <li><strong>Aggregated Reporting:</strong> You can generate stock reports filtered by Warehouse Type to see the total inventory across all your 'Retail Stores' combined.</li>
            </ul>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#warehouse-type-fields">Field Breakdown</a></li>
              <li><a href="#warehouse-type-actions">How to Use</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  company: {
    title: 'Company',
    icon: <Building2 size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Company Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>The Company module allows you to define the core organizational details of your business entities.</p>
            <h2 id="company-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Company Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The official registered name of the company.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Abbreviation</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>A short code or abbreviation for the company.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Default Currency</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The base currency used for accounting and transactions.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Domain</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The primary business domain or industry of the company.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Country</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The country where the company is headquartered.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Tax ID</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The official tax identification number (e.g., VAT, GST, EIN).</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Website</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The official website URL of the company.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Parent Company</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Used to create a group company structure by linking to a parent company.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#company-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  campaign: {
    title: 'Campaign',
    icon: <Megaphone size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Campaign Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Track your marketing initiatives and the leads they generate.</p>
            <h2 id="campaign-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Campaign Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>A unique and descriptive name for the marketing campaign.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Campaign Type</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The channel or type of campaign (e.g., Email, Social Media, Event).</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Status</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The current lifecycle stage (e.g., Planning, Active, Completed, Cancelled).</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Start Date</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The date the campaign is scheduled to begin.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>End Date</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The date the campaign is scheduled to conclude.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Description</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Detailed information regarding the campaign goals and audience.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#campaign-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  sales_person: {
    title: 'Sales Person',
    icon: <UserCircle size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Sales Person Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Manage the individuals or teams responsible for driving revenue.</p>
            <h2 id="sp-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Sales Person Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The full name of the sales representative.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Employee ID</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The internal ID linking this sales person to an employee record.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Commission Rate</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The standard percentage commission earned by this sales person.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Department</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The internal department this person belongs to.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Territory</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The geographical or logical region this sales person is assigned to.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Targets</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Sales goals and quotas assigned to this person.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#sp-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  address: {
    title: 'Address',
    icon: <MapPin size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Address Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Maintain physical locations for customers, suppliers, and your own companies.</p>
            <h2 id="address-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Address Title</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>A unique title to identify this address (e.g., 'Headquarters', 'Dubai Branch').</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Address Type</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The category of this address. Options include Billing, Shipping, Office, Personal, Plant, Postal, Shop, Subsidiary, Warehouse, Current, Permanent, Other.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Default: Billing</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Address Line 1</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The primary street address information.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Address Line 2</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Additional street address information.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>City</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The city or town of the address.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>State / Emirate</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The state, province, or emirate (e.g., Dubai, Abu Dhabi).</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Country</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The country this address is located in.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Default: India</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Postal Code / County</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>ZIP/Postal Code and regional County information.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Contact Info</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Email ID, Phone number, and Fax associated with this specific address.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Tax Category</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Used to determine taxation rules based on this address.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Flags</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Checkboxes to mark this as Primary Address, Shipping Address, Company Address, or Disabled.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Links</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Allows dynamic linking to other records using Link Doctype, Link Name, and Link Title.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#address-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  contact: {
    title: 'Contact',
    icon: <Contact size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Contact Management</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Manage specific individuals associated with your leads, customers, or suppliers.</p>
            <h2 id="contact-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>First Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The given name of the contact person.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Middle Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The middle name or initial of the contact person.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Last Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The family name or surname of the contact person.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Email Address</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Primary email address for communication.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Designation</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The job title or corporate role of the contact (e.g., CEO, Manager).</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Gender</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Gender classification (e.g., Male, Female, Prefer not to say).</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Status</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Pipeline status context (Open, Passive, Replied).</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Company Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Fallback company name if not linked to a specific customer record.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Address Link</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Select an existing Address from the address master to link to this contact.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Supplier ID</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Relational anchor to link this contact to a specific Supplier.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Phone Numbers</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Multiple phone numbers can be added, each with a Type (Mobile, Work, Home) and Number.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Social Links</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Multiple social media profiles can be added with Platform (LinkedIn, Twitter, etc.) and Profile URL.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#contact-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  tax_category: {
    title: 'Tax Category',
    icon: <Receipt size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Tax Category</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Categorize transactions to apply the correct Tax Templates automatically.</p>
            <h2 id="tax-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Title</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The name of the tax category (e.g., Out of State, Inter-state).</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Description</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Additional notes on when to apply this category.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Is Active</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Checkbox to toggle whether this tax category is currently available for use.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#tax-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  mode_of_payment: {
    title: 'Mode of Payment',
    icon: <CreditCard size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Mode of Payment</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Define how you receive and make payments (e.g., Cash, Bank Transfer, Credit Card).</p>
            <h2 id="mop-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Group Name / MOP Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The name of the payment mode (e.g., Bank Transfer, Credit Card).</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Parent Group</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Used if grouping payment modes hierarchically.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Is Group</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Check if this is a parent category meant to hold other payment modes, rather than a selectable mode itself.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Default Payment Terms</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Standard payment terms to apply when this mode is selected.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Default Price List</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The standard price list tied to this payment mode.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Credit Limits</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Define maximum credit allowed per company and whether to bypass strict checks.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#mop-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  payment_term: {
    title: 'Payment Term',
    icon: <FileText size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Payment Terms</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Set standard payment schedules and conditions for invoices and orders.</p>
            <h2 id="pt-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Payment Term Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Identifier for the term (e.g., Net 30, 50% Advance).</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Due Date Based On</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The trigger condition for the due date (e.g., Day(s) after invoice date).</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Credit Days</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The number of days allowed for payment before it becomes overdue.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Discount Type</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Whether early payment discounts are given as a Percentage or absolute Amount.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Discount</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The actual discount value applied if paid early.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Description</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Full text explaining the terms to be printed on invoices.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Is Active</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Whether this payment term is currently available for selection.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#pt-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  cost_center: {
    title: 'Cost Center',
    icon: <Landmark size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Cost Center</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Track expenses and revenues across different divisions or projects in your company.</p>
            <h2 id="cc-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Cost Center Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The name of the business unit or project.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Cost Center Number</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>An optional alphanumeric code for the cost center.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Company</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The company this cost center belongs to.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Parent Cost Center</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The parent node in the cost center hierarchy.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Is Group</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Check if this acts as a folder containing sub-cost centers.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Description</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Details about what expenses/revenues are tracked here.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#cc-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  department: {
    title: 'Department',
    icon: <Briefcase size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Department</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Structure your internal organizational units for HR and internal routing.</p>
            <h2 id="dept-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Department Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The name of the organizational unit.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Company</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The company the department belongs to.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Parent Department</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Used to build the company organizational chart.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Is Group</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Check if this department contains sub-departments.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Disabled</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Check to deactivate this department from the system.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Payroll Cost Center</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The default cost center to hit for employee salaries in this department.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Leave Block List</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Periods where employees in this department are restricted from taking leave.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Approvers</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Select the designated employees who can approve Shift Requests, Leaves, and Expenses.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#dept-fields">Field Breakdown</a></li>
            </ul>
          </div>
        </div>
      </div>
    )
  },
  fiscal_year: {
    title: 'Fiscal Year',
    icon: <Calendar size={24} />,
    content: (
      <div className="doc-section">
        <h1 className="page-title">Fiscal Year</h1>
        <div className="content-with-toc">
          <div className="main-text">
            <p>Define your financial accounting periods for reporting and tax purposes.</p>
            <h2 id="fy-fields">Complete Field Breakdown</h2>
            <div style={{ marginBottom: '20px' }}>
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
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Year Name</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The identifier for the fiscal period (e.g., FY-2026, 2026-27).</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Year Start Date</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The official beginning date of the fiscal year.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Year End Date</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>The official end date of the fiscal year.</td>
                    <td style={{ padding: '10px 12px', color: '#059669', whiteSpace: 'nowrap', fontWeight: 600 }}>✅ Mandatory</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Is Short/Long Year</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Check if the fiscal year duration is non-standard (not exactly 12 months).</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Disabled</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>Check to prevent any further transactions from being posted in this fiscal year.</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="toc-sidebar">
            <p className="toc-title">On this page</p>
            <ul className="toc-list">
              <li><a href="#fy-fields">Field Breakdown</a></li>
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
    'Controlled DocTypes: Lead, Opportunity, User, Company, Campaign, Salutation, Source, Territory, Industry, MarketSegment, Gender, Country, Currency, SalesPerson, Customer, CustomerGroup, Item, ItemGroup, Quotation, SalesOrder, DeliveryNote, SalesInvoice, Warehouse, Address, Contact, FiscalYear, PriceList, TaxCategory, ModeOfPayment, PaymentTerm, Supplier, SupplierGroup, CostCenter, Project, Department, State, UOM, PurchaseOrder, PurchaseReceipt, PurchaseInvoice, SupplierQuotation, WarehouseType.',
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
  ],
  report_overview: [
    'The Report Builder module allows you to create custom reports by selecting fields from any DocType and its related child tables.',
    'Select a Reference DocType, drag and drop fields, and save the report to generate custom views.'
  ],
  sales_register_reports: [
    'Sales Register Types',
    'Core Standard Sales Register, Report Builder Custom Sales Register, item-level details, multiple rows'
  ],
  company: [
    'Company Name, Abbreviation, Domain, Tax ID / GSTIN, Registration Details',
    'Parent Company, Child Companies, Default Currency, Default Letter Head'
  ],
  campaign: [
    'Campaign Name'
  ],
  sales_person: [
    'User, Employee, Parent Sales Person, Commission Rate, Cost Centre'
  ],
  address: [
    'Address Title, Address Line 2, City, Emirate, State/Province, Country, Postal Code',
    'Email Address, Phone, Fax, Tax Category'
  ],
  contact: [
    'First Name, Middle Name, Last Name, Gender Classification',
    'Email Address, Designation / Corporate Role, Link Global Address Record'
  ],
  tax_category: [
    'Title, Description'
  ],
  mode_of_payment: [
    'Group Name, Parent Group, Default Payment Terms, Default Price List'
  ],
  payment_term: [
    'Payment Term Name, Due Date Based On, Credit Days, Discount Type, Description'
  ],
  cost_center: [
    'Cost Center Name, Cost Center Number, Company, Parent Cost Center'
  ],
  department: [
    'Parent Department, Leave Block List, Payroll Cost Center'
  ],
  fiscal_year: [
    'Year Name, Year Start Date, Year End Date, Is Short/Long Year, Disabled'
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
            { id: 'item_group', label: 'Item Group', isLeaf: true },
            { id: 'suppliers', label: 'Suppliers', isLeaf: true },
            { id: 'supplier_group', label: 'Supplier Group', isLeaf: true },
            { id: 'purchase_orders', label: 'Purchase Order', isLeaf: true },
            { id: 'purchase_receipts', label: 'Purchase Receipt', isLeaf: true },
            { id: 'purchase_invoices', label: 'Purchase Invoice', isLeaf: true },
            { id: 'warehouse_type', label: 'Warehouse Type', isLeaf: true },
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
            { id: 'sales_person', label: 'Sales Person', isLeaf: true },
            { id: 'address', label: 'Address', isLeaf: true },
            { id: 'contact', label: 'Contact', isLeaf: true },
            { id: 'campaign', label: 'Campaign', isLeaf: true },
            { id: 'tax_category', label: 'Tax Category', isLeaf: true },
            { id: 'mode_of_payment', label: 'Mode of Payment', isLeaf: true },
            { id: 'payment_term', label: 'Payment Term', isLeaf: true },
            { id: 'cost_center', label: 'Cost Center', isLeaf: true },
            { id: 'company', label: 'Company', isLeaf: true },
            { id: 'department', label: 'Department', isLeaf: true },
            { id: 'fiscal_year', label: 'Fiscal Year', isLeaf: true },
            {
              id: 'reports',
              label: 'Report Builder',
              isCategory: true,
              children: [
                { id: 'report_overview', label: 'Overview', isLeaf: true },
                { id: 'sales_register_reports', label: 'Sales Register', isLeaf: true }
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
            }
          ]
        }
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

  const renderNavItems = (items, level = 0) => {
    return items.map(item => {
      const isExp = expandedGroups[item.id];
      const hasChildren = item.children && item.children.length > 0;
      const isActive = activeTab === item.id;

      return (
        <div key={item.id} className={level === 0 ? "nav-tree-group" : "nav-tree-subgroup"}>
          <div
            className={`nav-tree-item level-${level > 2 ? 2 : level} ${hasChildren ? 'has-children' : ''} ${isActive ? 'active' : ''}`}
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
            <div className={level === 0 ? "nav-tree-children" : "nav-tree-subchildren"}>
              {renderNavItems(item.children, level + 1)}
            </div>
          )}
        </div>
      );
    });
  };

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
          font-size: 30px;
          font-weight: 600;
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
          font-size: 24px;
          font-weight: 600;
          color: var(--text-primary);
          margin-top: 40px;
          margin-bottom: 16px;
        }

        .main-text > h2:first-child {
          margin-top: 0;
        }

        .doc-section h3 {
          font-size: 20px;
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
          font-size: 24px;
          font-weight: 600;
          color: #0f172a;
          margin-top: 0;
          margin-bottom: 24px;
        }

        .doc-section h3 {
          font-size: 20px;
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
          <h1>CRM Documentation</h1>
        </div>
        <div className="docs-nav">
          {renderNavItems(navTree)}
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
        <>
          <style>
            {`
              @keyframes docModalOverlayFade {
                from { opacity: 0; }
                to { opacity: 1; }
              }
              @keyframes docModalContentScale {
                from { opacity: 0; transform: scale(0.95) translateY(15px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }
            `}
          </style>
          <div className="modal-overlay" onClick={() => setInfoDocModal(null)} style={{ zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 14, 30, 0.6)', backdropFilter: 'blur(4px)', animation: 'docModalOverlayFade 0.2s ease-out forwards' }}>
            <div onClick={e => e.stopPropagation()} style={{ background: '#ffffff', borderRadius: '8px', width: '90vw', height: '90vh', maxWidth: '1200px', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', border: '1px solid #e2e8f0', animation: 'docModalContentScale 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', border: '1px solid #e2e8f0' }}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '22px', fontWeight: 600, color: '#0f172a' }}>{infoDocModal.title}</h4>
                    {infoDocModal.value !== 'Complete Field Breakdown' && (
                      <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#64748b' }}>{infoDocModal.value}</p>
                    )}
                  </div>
                </div>
                <button onClick={() => setInfoDocModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', padding: '8px', borderRadius: '4px', transition: 'all 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.background = '#e2e8f0'; e.currentTarget.style.color = '#0f172a'; }} onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748b'; }}>
                  <X size={24} />
                </button>
              </div>

              <div style={{ padding: '32px', overflowY: 'auto', flex: 1, background: '#ffffff' }}>
                {infoDocModal.value === 'Complete Field Breakdown' && (
                  <div style={{ marginBottom: '24px' }}>
                    <h5 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '18px', fontWeight: 600 }}>Documentation: Field Breakdown & Logic</h5>
                    <p style={{ margin: 0, color: '#475569', fontSize: '15px', lineHeight: '1.6' }}>Detailed explanation of all available configurations and their impact on the system.</p>
                  </div>
                )}

                {infoDocModal.exampleTitle && (
                  <div style={{ marginBottom: '32px', padding: '20px', background: '#f8fafc', borderLeft: '4px solid #0f172a', borderRadius: '0 8px 8px 0' }}>
                    <h6 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '16px', fontWeight: 600 }}>{infoDocModal.exampleTitle}</h6>
                    <p style={{ margin: 0, color: '#475569', fontSize: '14px', lineHeight: '1.6' }}>{infoDocModal.exampleText}</p>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '24px' }}>
                  {Object.entries(infoDocModal.record).map(([key, val]) => (
                    <div key={key} style={{ display: 'flex', flexDirection: 'column', padding: '24px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                      <span style={{ fontSize: '14px', color: '#0f172a', fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#cbd5e1' }}></div>
                        {key}
                      </span>
                      <span style={{ fontSize: '15px', color: '#475569', lineHeight: '1.6' }}>{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ padding: '20px 32px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setInfoDocModal(null)} style={{ padding: '10px 24px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 500, cursor: 'pointer', fontSize: '14px', transition: 'all 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.background = '#334155'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#0f172a'; }}>Close Window</button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default UserDocumentation;