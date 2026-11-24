import re

with open('crm-test/crm_frontend/src/components/quotation/CreateQuotation.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

# We need to construct the FormLayout children
# Replacing from:
#   {/* FORM AREA */}
#   <div className="clp-form-column" id="quotation-form">
# through:
#   {/* Any remaining unanchored Custom Sections */}
#   ...
#   </div>

# Let's write the complete FormLayout JSX replacement:

form_layout_code = '''              {/* FORM AREA */}
              <div className="clp-form-column" id="quotation-form">
                <FormLayout
                  customization={quotationCustom}
                  onBaseLayout={setBaseLayout}
                  classNames={{
                    section: "clp-section-card",
                    header: "clp-section-header",
                    title: "clp-section-title",
                    body: "clp-section-body",
                    grid: "clp-multi-column-grid",
                    column: "clp-column"
                  }}
                >
                  {/* ═════════ SECTION 1: MAIN INFORMATION ═════════ */}
                  <FormSection
                    name="main"
                    label={getSectionProperty('main', { label: 'Main Information' }).label || 'Main Information'}
                    desc="Series, Customer/Lead identification, order type & dates"
                    columns={2}
                    visible={!isSectionHidden('main')}
                  >
                    <CField
                      name="series"
                      label="Naming Series"
                      required={true}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <select
                          name="series"
                          value={header.series}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                          className="clp-select"
                        >
                          {namingSeriesOptions.length > 0 ? (
                            namingSeriesOptions.map(option => (
                              <option key={option} value={option}>{option}</option>
                            ))
                          ) : (
                            <option value="SAL-QTN-.YYYY.-.#####">SAL-QTN-.YYYY.-.#####</option>
                          )}
                        </select>
                      )}
                    </CField>

                    <CField
                      name="quotation_to"
                      label="Quotation To"
                      required={true}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <select
                          name="quotation_to"
                          className="clp-select"
                          value={quotationTo}
                          disabled={readOnly}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuotationTo(val);
                            setSelectedParty('');
                            setPartyName('');
                            setHeader(prev => ({
                              ...prev,
                              quotation_to: val,
                              party_name: '',
                              customer_name: ''
                            }));
                          }}
                        >
                          <option value="Customer">Customer</option>
                          <option value="Lead">Lead</option>
                        </select>
                      )}
                    </CField>

                    <CField
                      name="customer"
                      label={`${quotationTo} Name`}
                      required={true}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <SearchableSelect
                          className="clp-input"
                          value={selectedParty}
                          onChange={handlePartyChange}
                          options={partyList.map(p => {
                            const val = p.customer_name || p.full_name || p.lead_name || p.name;
                            const status = p.disabled ? 'Disabled' : (p.status || 'Active');
                            const isDis = p.disabled || String(p.status).toLowerCase() === 'disabled' || String(p.status).toLowerCase() === 'blacklisted';
                            return {
                              value: val,
                              label: val,
                              status: status,
                              disabled: isDis
                            };
                          })}
                          placeholder={`Search ${quotationTo}...`}
                          onCreateNew={() => {
                            if (quotationTo === 'Customer') {
                              setShowCustomerModal(true);
                            } else {
                              setShowLeadModal(true);
                            }
                          }}
                          createNewText={`+ Create a new ${quotationTo}`}
                          isReadOnly={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="date"
                      label="Date"
                      required={true}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="date"
                          name="date"
                          className="clp-input"
                          value={header.date}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                          onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                        />
                      )}
                    </CField>

                    <CField
                      name="order_type"
                      label="Order Type"
                      required={true}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <select
                          name="order_type"
                          className="clp-select"
                          value={header.order_type}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                        >
                          <option value="Sales">Sales</option>
                          <option value="Maintenance">Maintenance</option>
                          <option value="Shopping Cart">Shopping Cart</option>
                        </select>
                      )}
                    </CField>

                    <CField
                      name="valid_till"
                      label="Valid Till"
                      required={true}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="date"
                          name="valid_till"
                          className="clp-input"
                          value={header.valid_till}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                          onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                          min={new Date().toISOString().split('T')[0]}
                        />
                      )}
                    </CField>
                  </FormSection>

                  {/* ═════════ SECTION 2: CURRENCY & EXCHANGE RATE ═════════ */}
                  <FormSection
                    name="currency_exchange"
                    label={getSectionProperty('currency_exchange', { label: 'Currency & Exchange Rate' }).label || 'Currency & Exchange Rate'}
                    desc="Quotation currency and multi-currency exchange rates"
                    columns={2}
                    visible={!isSectionHidden('currency_exchange')}
                  >
                    <CField
                      name="currency"
                      label="Currency"
                      required={true}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <SearchableCurrencyDropdown
                          options={currencyList}
                          value={header.currency}
                          onChange={(val) => handleHeaderChange({ target: { name: 'currency', value: val } })}
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="exchange_rate"
                      label="Exchange Rate"
                      required={false}
                      visible={Boolean(header.currency && companyCurrency && header.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3))}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="number"
                          name="exchange_rate"
                          className="clp-input clp-input-amount"
                          value={header.exchange_rate ?? 1}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                          step="any"
                          placeholder="1.000000000"
                        />
                      )}
                    </CField>

                    <CField
                      name="scan_barcode"
                      label="Scan Barcode"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <div style={{ position: 'relative' }}>
                          <input
                            type="text"
                            name="scan_barcode"
                            className="clp-input"
                            value={header.scan_barcode}
                            onChange={handleHeaderChange}
                            onKeyDown={handleBarcodeScan}
                            placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
                            disabled={isScanningBarcode || readOnly}
                          />
                          <Barcode
                            onClick={handleBarcodeScan}
                            style={{ position: 'absolute', right: 12, top: 10, width: 16, height: 16, color: isScanningBarcode ? '#10b981' : '#94a3b8', cursor: 'pointer' }}
                            title="Scan barcode"
                          />
                        </div>
                      )}
                    </CField>
                  </FormSection>

                  {/* ═════════ SECTION 3: ITEMS TABLE ═════════ */}
                  <FormSection
                    name="items_section"
                    label={getSectionProperty('items_section', { label: 'Quotation Items' }).label || 'Quotation Items'}
                    desc="Products, quantities, rates, and itemized calculations"
                    columns={1}
                    visible={!isSectionHidden('items_section') && !getFieldProperty('items', { hidden: false }).hidden}
                  >
                    <FixedBlock>
                      <ItemTable
                        items={items}
                        setItems={setItems}
                        partyType={quotationTo}
                        partyName={selectedParty}
                        currency={header.currency}
                        companyCurrency={companyCurrency}
                        conversionRate={header.exchange_rate || 1}
                        onTotalsChange={handleTotalsChange}
                        sectionNumber={sectionNumbers['items_section'] || '03'}
                        isReadOnly={getFieldProperty('items', {}).read_only}
                        onAddNewItem={() => setShowItemModal(true)}
                        onAddNewUOM={() => setShowUOMModal(true)}
                        navigate={navigate}
                        customization={quotationCustom}
                      />
                    </FixedBlock>
                  </FormSection>

                  {/* ═════════ SECTION 4: TAXES AND CHARGES ═════════ */}
                  <FormSection
                    name="taxes"
                    label={getSectionProperty('taxes', { label: 'Taxes and Charges' }).label || 'Taxes and Charges'}
                    desc="Tax category, shipping rules, tax templates and calculation table"
                    columns={2}
                    visible={!isSectionHidden('taxes')}
                  >
                    <CField
                      name="tax_category"
                      label="Tax Category"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <SearchableSelect
                          className="clp-input"
                          value={header.tax_category}
                          onChange={(val) => handleHeaderChange({ target: { name: 'tax_category', value: val } })}
                          options={taxCategoryList.map(tc => ({ value: tc.tax_category_name || tc.name || tc.title, label: tc.tax_category_name || tc.name || tc.title }))}
                          placeholder="Search Tax Category..."
                          onCreateNew={() => {
                            navigate('/create-tax-category', { state: { returnUrl: '/quotations/new' + (location.search || '') } });
                          }}
                          createNewText="+ Create a new Tax Category"
                          isReadOnly={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="shipping_rule"
                      label="Shipping Rule"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="text"
                          name="shipping_rule"
                          className="clp-input"
                          value={header.shipping_rule}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="incoterm"
                      label="Incoterm"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="text"
                          name="incoterm"
                          className="clp-input"
                          value={header.incoterm}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="tax_template"
                      label="Sales Taxes Template"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <SearchableSelect
                          className="clp-input"
                          value={header.tax_template}
                          onChange={(val) => handleHeaderChange({ target: { name: 'tax_template', value: val } })}
                          options={salesTaxTemplateList.map(st => ({ value: st.title || st.name, label: st.title || st.name }))}
                          placeholder="Search Template..."
                          onCreateNew={() => {
                            navigate('/sales-taxes-templates/new', { state: { returnUrl: '/quotations/new' + (location.search || '') } });
                          }}
                          createNewText="+ Create a new Template"
                          isReadOnly={readOnly}
                        />
                      )}
                    </CField>

                    <FixedBlock visible={!getFieldProperty('tax_template').hidden}>
                      <div style={{ marginTop: '16px' }}>
                        <label className="clp-label" style={{ marginBottom: '8px' }}>Sales Taxes & Charges Table</label>
                        <SalesTaxTable
                          taxes={taxes.map((t, idx) => ({ ...t, id: t.id || idx + Date.now() }))}
                          accounts={accountsList}
                          navigate={navigate}
                          onTableChange={(id, field, value) => {
                            const idx = taxes.findIndex(t => (t.id === id || (t.id == null && taxes.indexOf(t) + Date.now() === id)));
                            if (idx !== -1) handleTaxChange(idx, field, value);
                          }}
                          onAddRow={addTaxRow}
                          onRemoveRow={(id) => {
                            const idx = taxes.findIndex(t => t.id === id);
                            if (idx !== -1) {
                              const newTaxes = [...taxes];
                              newTaxes.splice(idx, 1);
                              setTaxes(newTaxes);
                            }
                          }}
                          subtotal={totals.net_total || 0}
                          totalQuantity={totals.total_qty || 0}
                          totalTaxes={totals.total_taxes.toFixed(2)}
                          isReadOnly={false}
                        />
                      </div>
                    </FixedBlock>
                  </FormSection>

                  {/* ═════════ SECTION 5: TOTALS ═════════ */}
                  <FormSection
                    name="totals"
                    label={getSectionProperty('totals', { label: 'Quotation Totals' }).label || 'Quotation Totals'}
                    desc="Grand total, rounded options, and in-words verification"
                    columns={2}
                    visible={!isSectionHidden('totals')}
                  >
                    <CField
                      name="net_total"
                      label={`Net Total (${header.currency || companyCurrency})`}
                      required={false}
                      readOnly={true}
                      showLabel={false}
                    >
                      {() => (
                        <input
                          type="text"
                          name="net_total"
                          className="clp-input clp-input-amount"
                          readOnly
                          value={totals.net_total.toFixed(2)}
                          style={{ background: 'var(--clp-card-subtle)', fontWeight: 600 }}
                        />
                      )}
                    </CField>

                    <CField
                      name="total_taxes"
                      label={`Total Taxes (${header.currency || companyCurrency})`}
                      required={false}
                      readOnly={true}
                      showLabel={false}
                    >
                      {() => (
                        <input
                          type="text"
                          name="total_taxes"
                          className="clp-input clp-input-amount"
                          readOnly
                          value={totals.total_taxes.toFixed(2)}
                          style={{ background: 'var(--clp-card-subtle)', fontWeight: 600 }}
                        />
                      )}
                    </CField>

                    <CField
                      name="grand_total"
                      label={`Grand Total (${header.currency || companyCurrency})`}
                      required={false}
                      readOnly={true}
                      showLabel={false}
                    >
                      {() => (
                        <input
                          type="text"
                          name="grand_total"
                          className="clp-input clp-input-amount"
                          readOnly
                          value={totals.grand_total.toFixed(2)}
                          style={{ background: 'var(--clp-card-subtle)', fontWeight: 700, fontSize: '13px', color: 'var(--clp-primary)' }}
                        />
                      )}
                    </CField>

                    <CField
                      name="disable_rounded_total"
                      label="Rounding"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <div
                          className="clp-input"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            cursor: readOnly ? 'not-allowed' : 'pointer',
                            padding: '0 10px'
                          }}
                        >
                          <label className="clp-toggle-switch" style={{ margin: 0, cursor: readOnly ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', userSelect: 'none', width: '100%' }}>
                            <input
                              type="checkbox"
                              name="disable_rounded_total"
                              checked={!!header.disable_rounded_total}
                              onChange={handleHeaderChange}
                              disabled={readOnly}
                              style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
                            />
                            <span className={`clp-switch-track ${header.disable_rounded_total ? 'is-on' : 'is-off'}`} style={{ flexShrink: 0 }}>
                              <span className="clp-switch-icon clp-switch-icon-check" aria-hidden="true">
                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </span>
                              <span className="clp-switch-icon clp-switch-icon-cross" aria-hidden="true">
                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="18" y1="6" x2="6" y2="18" />
                                  <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                              </span>
                              <span className="clp-switch-thumb">
                                <span className="clp-switch-grip">
                                  <span />
                                  <span />
                                  <span />
                                </span>
                              </span>
                            </span>
                            <span className="clp-label" style={{ margin: 0, cursor: readOnly ? 'not-allowed' : 'pointer', fontSize: '11.5px', fontWeight: 600, flex: 1, whiteSpace: 'nowrap' }}>
                              <span className="clp-label-full-text">Disable Rounded Total</span>
                              <span className="clp-label-compact-text">Disable Rounded</span>
                            </span>
                            <span className={`clp-switch-badge ${header.disable_rounded_total ? 'is-on' : 'is-off'}`} style={{ fontSize: '9.5px', padding: '1px 5px', flexShrink: 0 }}>
                              {header.disable_rounded_total ? 'ON' : 'OFF'}
                            </span>
                          </label>
                        </div>
                      )}
                    </CField>

                    <CField
                      name="in_words"
                      label={`In Words (${header.currency || companyCurrency})`}
                      required={false}
                      readOnly={true}
                      showLabel={false}
                    >
                      {() => (
                        <input
                          type="text"
                          name="in_words"
                          className="clp-input"
                          readOnly
                          value={totals.in_words}
                          style={{ background: 'var(--clp-card-subtle)', color: 'var(--clp-text-secondary)' }}
                        />
                      )}
                    </CField>

                    <CField
                      name="apply_additional_discount_on"
                      label="Apply Discount On"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <select
                          name="apply_additional_discount_on"
                          className="clp-select"
                          value={header.apply_additional_discount_on || 'Grand Total'}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                        >
                          <option value="Grand Total">Grand Total</option>
                          <option value="Net Total">Net Total</option>
                        </select>
                      )}
                    </CField>

                    <CField
                      name="coupon_code"
                      label="Coupon Code"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="text"
                          name="coupon_code"
                          className="clp-input"
                          value={header.coupon_code || ''}
                          onChange={handleHeaderChange}
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="additional_discount_percentage"
                      label="Discount Percentage (%)"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="number"
                          name="additional_discount_percentage"
                          className="clp-input clp-input-amount"
                          value={header.additional_discount_percentage || ''}
                          onChange={handleHeaderChange}
                          placeholder="0.00"
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="additional_discount_amount"
                      label={`Discount Amount (${header.currency || companyCurrency})`}
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="number"
                          name="additional_discount_amount"
                          className="clp-input clp-input-amount"
                          value={header.additional_discount_amount || ''}
                          onChange={handleHeaderChange}
                          placeholder="0.00"
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="referral_sales_partner"
                      label="Referral Sales Partner"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <SearchableSelect
                          className="clp-input"
                          value={header.referral_sales_partner}
                          onChange={(val) => handleHeaderChange({ target: { name: 'referral_sales_partner', value: val } })}
                          options={salesPartnerList.map(sp => ({ value: sp.partner_name || sp.name, label: sp.partner_name || sp.name }))}
                          placeholder="Search Sales Partner..."
                          isReadOnly={readOnly}
                        />
                      )}
                    </CField>
                  </FormSection>

                  {/* ═════════ SECTION 6: ADDRESS & CONTACT ═════════ */}
                  <FormSection
                    name="address"
                    label={getSectionProperty('address', { label: 'Dynamic Mapped Office & Billing Locations' }).label || 'Dynamic Mapped Office & Billing Locations'}
                    desc="Configure billing and shipping addresses linked to this quotation"
                    columns={1}
                    visible={!isSectionHidden('address')}
                  >
                    <FixedBlock>
                      <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} isReadOnly={getSectionProperty('address', {}).read_only} />
                    </FixedBlock>
                  </FormSection>

                  {/* ═════════ SECTION 7: PAYMENT TERMS & SCHEDULE ═════════ */}
                  <FormSection
                    name="payment_terms_schedule"
                    label={getSectionProperty('payment_terms_schedule', { label: 'Payment Terms & Schedule' }).label || 'Payment Terms & Schedule'}
                    desc="Payment schedule and terms template"
                    columns={2}
                    visible={!isSectionHidden('payment_terms_schedule')}
                  >
                    <CField
                      name="payment_terms_template"
                      label="Payment Terms Template"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <SearchableSelect
                          className="clp-input"
                          value={termsData.payment_terms_template}
                          onChange={(val) => {
                            handleTermsChange({ target: { name: 'payment_terms_template', value: val } });
                            handleTemplateSelect(val);
                          }}
                          options={paymentTermsTemplateList.map(pt => ({ value: pt.template_name || pt.name, label: pt.template_name || pt.name }))}
                          placeholder="Search Payment Terms Template..."
                          onCreateNew={() => setShowPaymentTermModal(true)}
                          createNewText="+ Create a new Payment Terms Template"
                          isReadOnly={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="payment_schedule"
                      label="Payment Schedule Table"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <PaymentScheduleTable
                          payment_schedule={paymentSchedules}
                          onTableChange={handlePaymentScheduleChange}
                          onAddRow={addPaymentScheduleRow}
                          onRemoveRow={removePaymentScheduleRow}
                          grandTotal={totals.grand_total}
                          companyCurrency={header.currency || companyCurrency}
                          paymentTermsList={paymentTermsList}
                          onAdvancedSearchClick={() => setShowAdvancedPaymentTermSearch(true)}
                          isReadOnly={readOnly}
                        />
                      )}
                    </CField>
                  </FormSection>

                  {/* ═════════ SECTION 8: TERMS & CONDITIONS ═════════ */}
                  <FormSection
                    name="terms_conditions_details"
                    label={getSectionProperty('terms_conditions_details', { label: 'Terms & Conditions Details' }).label || 'Terms & Conditions Details'}
                    desc="Commercial contract clauses and customer agreements"
                    columns={2}
                    visible={!isSectionHidden('terms_conditions_details')}
                  >
                    <CField
                      name="terms"
                      label="Terms and Conditions"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <SearchableSelect
                          className="clp-input"
                          value={termsData.terms}
                          onChange={(val) => handleTermsChange({ target: { name: 'terms', value: val } })}
                          options={termsList.map(t => ({ value: t.title || t.name, label: t.title || t.name }))}
                          placeholder="Search Terms and Conditions..."
                          onCreateNew={() => navigate('/terms-and-conditions/new')}
                          createNewText="+ Create a new Terms and Conditions"
                          isReadOnly={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="term_details"
                      label="Terms and Conditions Details"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <textarea
                          name="term_details"
                          className="clp-input"
                          rows={4}
                          value={termsData.term_details}
                          onChange={(e) => handleTermsChange({ target: { name: 'term_details', value: e.target.value } })}
                          disabled={readOnly}
                          style={{ minHeight: '90px' }}
                        />
                      )}
                    </CField>
                  </FormSection>

                  {/* ═════════ SECTION 9: LOST REASONS & COMPETITORS ═════════ */}
                  <FormSection
                    name="lost_reasons_competitors"
                    label={getSectionProperty('lost_reasons_competitors', { label: 'Lost Reasons & Competitors' }).label || 'Lost Reasons & Competitors'}
                    desc="Post-deal outcome analysis and competitive intelligence"
                    columns={2}
                    visible={!isSectionHidden('lost_reasons_competitors')}
                  >
                    <CField
                      name="lost_reasons"
                      label="Lost Reasons"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <textarea
                          name="lost_reasons"
                          className="clp-input"
                          rows={2}
                          value={moreInfoData.lost_reasons}
                          onChange={handleMoreInfoChange}
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="competitors"
                      label="Competitors"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="text"
                          name="competitors"
                          className="clp-input"
                          value={moreInfoData.competitors}
                          onChange={handleMoreInfoChange}
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="status"
                      label="Status"
                      required={true}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <select
                          name="status"
                          className="clp-select"
                          value={moreInfoData.status}
                          onChange={handleMoreInfoChange}
                          disabled={readOnly}
                        >
                          <option value="Draft">Draft</option>
                          <option value="Open">Open</option>
                          <option value="Replied">Replied</option>
                          <option value="Ordered">Ordered</option>
                          <option value="Lost">Lost</option>
                          <option value="Cancelled">Cancelled</option>
                          <option value="Expired">Expired</option>
                        </select>
                      )}
                    </CField>

                    <CField
                      name="opportunity"
                      label="Opportunity"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <SearchableSelect
                          className="clp-input"
                          value={moreInfoData.opportunity}
                          onChange={(val) => handleMoreInfoChange({ target: { name: 'opportunity', type: 'text', value: val } })}
                          options={opportunityList.map((opp) => ({
                            value: opp.name,
                            label: `${opp.name}: ${opp.customer_name || opp.title || ''}`
                          }))}
                          placeholder="Select Opportunity..."
                          isReadOnly={readOnly}
                        />
                      )}
                    </CField>
                  </FormSection>

                  {/* ═════════ SECTION 10: ADDITIONAL INFO ═════════ */}
                  <FormSection
                    name="additional_info"
                    label={getSectionProperty('additional_info', { label: 'Additional Info' }).label || 'Additional Info'}
                    desc="Territory assignment, linked supplier quotation, and custom fields"
                    columns={2}
                    visible={!isSectionHidden('additional_info')}
                  >
                    <CField
                      name="territory"
                      label="Territory"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="text"
                          name="territory"
                          className="clp-input"
                          value={moreInfoData.territory}
                          onChange={handleMoreInfoChange}
                          disabled={readOnly}
                        />
                      )}
                    </CField>

                    <CField
                      name="supplier_quotation"
                      label="Supplier Quotation"
                      required={false}
                      showLabel={false}
                    >
                      {({ readOnly }) => (
                        <input
                          type="text"
                          name="supplier_quotation"
                          className="clp-input"
                          value={moreInfoData.supplier_quotation}
                          onChange={handleMoreInfoChange}
                          disabled={readOnly}
                        />
                      )}
                    </CField>
                  </FormSection>
                </FormLayout>
              </div>'''

start_marker = '{/* FORM AREA */}'
end_marker = '{/* Any remaining unanchored Custom Sections */}'

pos_start = text.find(start_marker)
pos_end = text.find(end_marker)

# We want to replace from pos_start up to the closing </div> of clp-form-column
# Let's find pos_end and then the end of the unanchored map and its trailing </div>
sub = text[pos_end:]
match_div = re.search(r'\.map\(renderCustomSection\)\}\s*</div>', sub)
if match_div:
    actual_end = pos_end + match_div.end()
    new_text = text[:pos_start] + form_layout_code + text[actual_end:]
    with open('crm-test/crm_frontend/src/components/quotation/CreateQuotation.jsx', 'w', encoding='utf-8') as f:
        f.write(new_text)
    print('Replaced form area successfully!')
else:
    print('Failed to find end marker closing div')
