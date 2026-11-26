import React, { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { LandingPage } from './pages/LandingPage';
import { NotFound } from './pages/NotFound';

// Lazy load screens for optimized bundle size & fast initial load
const Dashboard = React.lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Customers = React.lazy(() => import('./pages/Customers').then(m => ({ default: m.Customers })));
const Employees = React.lazy(() => import('./pages/Employees').then(m => ({ default: m.Employees })));
const Products = React.lazy(() => import('./pages/Products').then(m => ({ default: m.Products })));
const Warehouses = React.lazy(() => import('./pages/Warehouses').then(m => ({ default: m.Warehouses })));
const ItemGroups = React.lazy(() => import('./pages/ItemGroups').then(m => ({ default: m.ItemGroups })));
const Suppliers = React.lazy(() => import('./pages/Suppliers').then(m => ({ default: m.Suppliers })));
const Expenses = React.lazy(() => import('./pages/Expenses').then(m => ({ default: m.Expenses })));
const PaymentMethods = React.lazy(() => import('./pages/PaymentMethods').then(m => ({ default: m.PaymentMethods })));
const SalesOrders = React.lazy(() => import('./pages/SalesOrders').then(m => ({ default: m.SalesOrders })));
const PurchaseOrders = React.lazy(() => import('./pages/PurchaseOrders').then(m => ({ default: m.PurchaseOrders })));
const GoodsReceipts = React.lazy(() => import('./pages/GoodsReceipts').then(m => ({ default: m.GoodsReceipts })));
const CustomerDiscounts = React.lazy(() => import('./pages/CustomerDiscounts').then(m => ({ default: m.CustomerDiscounts })));
const SupplierDiscounts = React.lazy(() => import('./pages/SupplierDiscounts').then(m => ({ default: m.SupplierDiscounts })));
const CustomerSettlements = React.lazy(() => import('./pages/CustomerSettlements').then(m => ({ default: m.CustomerSettlements })));
const SupplierSettlements = React.lazy(() => import('./pages/SupplierSettlements').then(m => ({ default: m.SupplierSettlements })));
const CashTransfers = React.lazy(() => import('./pages/CashTransfers').then(m => ({ default: m.CashTransfers })));
const WarehouseTransfers = React.lazy(() => import('./pages/WarehouseTransfers').then(m => ({ default: m.WarehouseTransfers })));
const OpeningStockBalances = React.lazy(() => import('./pages/OpeningStockBalances').then(m => ({ default: m.OpeningStockBalances })));
const StockAdjustments = React.lazy(() => import('./pages/StockAdjustments').then(m => ({ default: m.StockAdjustments })));
const Users = React.lazy(() => import('./pages/Users').then(m => ({ default: m.Users })));
const CustomerStatement = React.lazy(() => import('./pages/CustomerStatement').then(m => ({ default: m.CustomerStatement })));
const SupplierStatement = React.lazy(() => import('./pages/SupplierStatement').then(m => ({ default: m.SupplierStatement })));
const StockCardReport = React.lazy(() => import('./pages/StockCardReport').then(m => ({ default: m.StockCardReport })));
const StockBalancesReport = React.lazy(() => import('./pages/StockBalancesReport').then(m => ({ default: m.StockBalancesReport })));
const CustomerBalances = React.lazy(() => import('./pages/CustomerBalances').then(m => ({ default: m.CustomerBalances })));
const SupplierBalances = React.lazy(() => import('./pages/SupplierBalances').then(m => ({ default: m.SupplierBalances })));
const ExpensesReport = React.lazy(() => import('./pages/ExpensesReport').then(m => ({ default: m.ExpensesReport })));
const CashBalances = React.lazy(() => import('./pages/CashBalances').then(m => ({ default: m.CashBalances })));
const CompanySettings = React.lazy(() => import('./pages/CompanySettings').then(m => ({ default: m.CompanySettings })));
const CurrencySettings = React.lazy(() => import('./pages/CurrencySettings').then(m => ({ default: m.CurrencySettings })));
const EtaSettings = React.lazy(() => import('./pages/EtaSettings').then(m => ({ default: m.EtaSettings })));
const Currencies = React.lazy(() => import('./pages/Currencies'));
const AccountTypes = React.lazy(() => import('./pages/AccountTypes').then(m => ({ default: m.AccountTypes })));
const Accounts = React.lazy(() => import('./pages/Accounts').then(m => ({ default: m.Accounts })));
const ChartOfAccounts = React.lazy(() => import('./pages/ChartOfAccounts').then(m => ({ default: m.ChartOfAccounts })));
const JournalEntries = React.lazy(() => import('./pages/JournalEntries').then(m => ({ default: m.JournalEntries })));
const IntegrityDashboard = React.lazy(() => import('./pages/IntegrityDashboard').then(m => ({ default: m.IntegrityDashboard })));
const DiscountSettings = React.lazy(() => import('./pages/DiscountSettings').then(m => ({ default: m.DiscountSettings })));
const DefaultAccountsSettings = React.lazy(() => import('./pages/DefaultAccountsSettings').then(m => ({ default: m.DefaultAccountsSettings })));
const BackupRestore = React.lazy(() => import('./pages/BackupRestore').then(m => ({ default: m.BackupRestore })));
const PeriodClosing = React.lazy(() => import('./pages/PeriodClosing').then(m => ({ default: m.PeriodClosing })));
const DashboardBuilder = React.lazy(() => import('./pages/DashboardBuilder').then(m => ({ default: m.DashboardBuilder })));
const Invoices = React.lazy(() => import('./pages/Invoices').then(m => ({ default: m.Invoices })));
const PurchaseInvoices = React.lazy(() => import('./pages/PurchaseInvoices').then(m => ({ default: m.PurchaseInvoices })));
const Receipts = React.lazy(() => import('./pages/Receipts').then(m => ({ default: m.Receipts })));
const PaymentVouchers = React.lazy(() => import('./pages/PaymentVouchers').then(m => ({ default: m.PaymentVouchers })));
const SupplierPaymentVouchers = React.lazy(() => import('./pages/SupplierPaymentVouchers').then(m => ({ default: m.SupplierPaymentVouchers })));
const IssuedCheques = React.lazy(() => import('./pages/IssuedCheques').then(m => ({ default: m.IssuedCheques })));
const ReceivedCheques = React.lazy(() => import('./pages/ReceivedCheques').then(m => ({ default: m.ReceivedCheques })));
const EgyptianBanks = React.lazy(() => import('./pages/EgyptianBanks').then(m => ({ default: m.EgyptianBanks })));
const Returns = React.lazy(() => import('./pages/Returns').then(m => ({ default: m.Returns })));
const PurchaseReturns = React.lazy(() => import('./pages/PurchaseReturns').then(m => ({ default: m.PurchaseReturns })));
const GeneralStockMovementsReport = React.lazy(() => import('./pages/GeneralStockMovementsReport').then(m => ({ default: m.GeneralStockMovementsReport })));
const SalesReport = React.lazy(() => import('./pages/SalesReport').then(m => ({ default: m.SalesReport })));
const ActivityLogPage = React.lazy(() => import('./pages/ActivityLog').then(m => ({ default: m.ActivityLogPage })));
const ActivityLogCancellationsPage = React.lazy(() => import('./pages/ActivityLog').then(m => ({ default: m.ActivityLogCancellationsPage })));
const ActivityLogModificationsPage = React.lazy(() => import('./pages/ActivityLog').then(m => ({ default: m.ActivityLogModificationsPage })));
const ActivityLogViewsPage = React.lazy(() => import('./pages/ActivityLog').then(m => ({ default: m.ActivityLogViewsPage })));
const ActivityLogPrintsPage = React.lazy(() => import('./pages/ActivityLog').then(m => ({ default: m.ActivityLogPrintsPage })));
const DetailedJournalEntries = React.lazy(() => import('./pages/DetailedJournalEntries').then(m => ({ default: m.DetailedJournalEntries })));
const CreateJournalEntry = React.lazy(() => import('./pages/CreateJournalEntry').then(m => ({ default: m.CreateJournalEntry })));
const GeneralLedger = React.lazy(() => import('./pages/GeneralLedger').then(m => ({ default: m.GeneralLedger })));
const TrialBalance = React.lazy(() => import('./pages/TrialBalance').then(m => ({ default: m.TrialBalance })));
const IncomeStatement = React.lazy(() => import('./pages/IncomeStatement').then(m => ({ default: m.IncomeStatement })));
const BalanceSheet = React.lazy(() => import('./pages/BalanceSheet').then(m => ({ default: m.BalanceSheet })));
const CashFlowStatement = React.lazy(() => import('./pages/CashFlowStatement').then(m => ({ default: m.CashFlowStatement })));
const CashAsOfBalances = React.lazy(() => import('./pages/CashAsOfBalances').then(m => ({ default: m.CashAsOfBalances })));
const PosBranchLinking = React.lazy(() => import('./pages/PosBranchLinking').then(m => ({ default: m.PosBranchLinking })));
const PosConnectedBranches = React.lazy(() => import('./pages/PosConnectedBranches').then(m => ({ default: m.PosConnectedBranches })));
const EtaDashboard = React.lazy(() => import('./pages/EtaDashboard').then(m => ({ default: m.EtaDashboard })));
const EtaReceivedInvoices = React.lazy(() => import('./pages/EtaReceivedInvoices').then(m => ({ default: m.EtaReceivedInvoices })));
const EtaDetailedInvoices = React.lazy(() => import('./pages/EtaDetailedInvoices').then(m => ({ default: m.EtaDetailedInvoices })));
const EtaSupplierMapping = React.lazy(() => import('./pages/EtaSupplierMapping').then(m => ({ default: m.EtaSupplierMapping })));
const EtaItemMapping = React.lazy(() => import('./pages/EtaItemMapping').then(m => ({ default: m.EtaItemMapping })));
const EtaSentItemMapping = React.lazy(() => import('./pages/EtaSentItemMapping').then(m => ({ default: m.EtaSentItemMapping })));
const EtaTaxTypesGuide = React.lazy(() => import('./pages/EtaTaxTypesGuide').then(m => ({ default: m.EtaTaxTypesGuide })));
const IfrsGuide = React.lazy(() => import('./pages/IfrsGuide'));
const FixedAssets = React.lazy(() => import('./pages/FixedAssets').then(m => ({ default: m.FixedAssets })));
const DocumentImport = React.lazy(() => import('./pages/DocumentImport').then(m => ({ default: m.DocumentImport })));
const DataCountsValues = React.lazy(() => import('./pages/DataCountsValues').then(m => ({ default: m.DataCountsValues })));
const AgingReport = React.lazy(() => import('./pages/AgingReport').then(m => ({ default: m.AgingReport })));
const TransactionsSearch = React.lazy(() => import('./pages/TransactionsSearch').then(m => ({ default: m.TransactionsSearch })));
const InternalMail = React.lazy(() => import('./pages/InternalMail').then(m => ({ default: m.InternalMail })));
const SuperAdminDashboard = React.lazy(() => import('./pages/SuperAdminDashboard').then(m => ({ default: m.SuperAdminDashboard })));
const SystemCheck = React.lazy(() => import('./pages/SystemCheck').then(m => ({ default: m.SystemCheck })));
const OperationCategories = React.lazy(() => import('./pages/OperationCategories').then(m => ({ default: m.OperationCategories })));
const OperationFields = React.lazy(() => import('./pages/OperationFields').then(m => ({ default: m.OperationFields })));
const Operations = React.lazy(() => import('./pages/Operations').then(m => ({ default: m.Operations })));
const Departments = React.lazy(() => import('./pages/Departments').then(m => ({ default: m.Departments })));
const CostCenters = React.lazy(() => import('./pages/CostCenters').then(m => ({ default: m.CostCenters })));
const Templates = React.lazy(() => import('./pages/Templates').then(m => ({ default: m.Templates })));
const ContactMessages = React.lazy(() => import('./pages/ContactMessages').then(m => ({ default: m.ContactMessages })));

import { useNavigation } from './contexts/NavigationContext';
import { useLanguage } from './contexts/LanguageContext';

import DatabaseError from './components/DatabaseError';
import { MaintenanceModeGuard } from './components/MaintenanceModeGuard';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { UnifiedPrintEngine } from './components/UnifiedPrintEngine';
import { LoadingScreen } from './components/LoadingScreen';
import { SubscriptionExpiredScreen } from './components/SubscriptionExpiredScreen';

export default function App() {
  const { t, dir } = useLanguage();
  const { isAuthenticated, loading: authLoading, isSuperAdmin, user, isSubscriptionExpired } = useAuth();
  const { currentPage, setCurrentPage, openTabs, activeTabId } = useNavigation();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [dbError, setDbError] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  React.useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
  };

  if (dbError) {
    return <DatabaseError error={dbError} />;
  }

  return (
    <div className={`min-h-screen bg-stone-50 font-sans text-stone-900 ${dir === 'rtl' ? 'rtl' : 'ltr'}`} dir={dir}>
      <UnifiedPrintEngine />
      {authLoading && !user ? (
        <LoadingScreen key="loading" />
      ) : (
        <MaintenanceModeGuard key="app">
          <ChangePasswordModal />
          {!isAuthenticated ? (
            currentPath === '/login' || currentPath === '/register' ? (
              <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
                {authMode === 'login' ? (
                  <Login onToggle={() => setAuthMode('register')} onBack={() => navigateTo('/')} />
                ) : (
                  <Register onToggle={() => setAuthMode('login')} onBack={() => navigateTo('/')} />
                )}
              </div>
            ) : (
              <LandingPage
                onGetStarted={() => navigateTo('/login')}
                onLogin={() => navigateTo('/login')}
              />
            )
          ) : isSubscriptionExpired && window.location.pathname !== '/super-admin@m@r2020' ? (
            <SubscriptionExpiredScreen />
          ) : (
            <Layout onNavigate={setCurrentPage} currentPage={currentPage}>
              <div className="relative w-full h-full">
                {window.location.pathname === '/super-admin@m@r2020' && isSuperAdmin ? (
                  <React.Suspense fallback={
                    <div className="flex items-center justify-center p-20 w-full h-full min-h-[300px]">
                      <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  }>
                    <SuperAdminDashboard />
                  </React.Suspense>
                ) : (
                  openTabs.map((tab) => (
                    <div 
                      key={tab.id} 
                      className={activeTabId === tab.id ? 'block' : 'hidden'}
                    >
                      <React.Suspense fallback={
                        <div className="flex items-center justify-center p-20 w-full h-full min-h-[300px]">
                          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      }>
                        {getPageComponent(tab.id)}
                      </React.Suspense>
                    </div>
                  ))
                )}
              </div>
            </Layout>
          )}
        </MaintenanceModeGuard>
      )}
    </div>
  );

  function getPageComponent(id: string) {
    if (id === 'contact_messages') {
      if (!isSuperAdmin) return <NotFound />;
      return <ContactMessages />;
    }

    // Super Admin specific pages
    if (isSuperAdmin) {
      if (id === 'internal_mail') return <InternalMail />;
      if (id === 'dashboard' || id === 'super_admin_dashboard') return <SuperAdminDashboard />;
      if (id === 'companies') return <SuperAdminDashboard initialTab="companies" />;
      if (id === 'users') return <SuperAdminDashboard initialTab="users" />;
      if (id === 'subscriptions') return <SuperAdminDashboard initialTab="subscriptions" />;
      if (id === 'system_settings') return <SuperAdminDashboard initialTab="settings" />;
      if (id === 'activity_log') return <SuperAdminDashboard initialTab="audit" />;
      if (id === 'system_check') return <SuperAdminDashboard initialTab="system" />;
      if (id === 'monitoring') return <SuperAdminDashboard initialTab="monitoring" />;
      if (id === 'backup_restore') return <BackupRestore />;
      if (id === 'global_reports') return <SuperAdminDashboard initialTab="reports" />;
      
      // Prevent any company ERP route from loading for Super Admin
      return <SuperAdminDashboard />;
    }

    switch (id) {
      case 'dashboard': return <Dashboard />;
      case 'dashboard_designer': return <DashboardBuilder />;
      case 'customers': return <Customers />;
      case 'employees': return <Employees />;
      case 'products': return <Products />;
      case 'warehouses': return <Warehouses />;
      case 'item_groups': return <ItemGroups />;
      case 'suppliers': return <Suppliers />;
      case 'expenses': return <Expenses />;
      case 'payment_methods': return <PaymentMethods />;
      case 'transactions_search': return <TransactionsSearch />;
      case 'internal_mail': return <InternalMail />;
      case 'invoices': return <Invoices />;// Invoices page
      case 'sales_orders': return <SalesOrders />;
      case 'purchase_invoices': return <PurchaseInvoices />;
      case 'goods_receipts': return <GoodsReceipts />;
      case 'purchase_orders': return <PurchaseOrders />;
      case 'receipts': return <Receipts />;
      case 'payment_vouchers': return <PaymentVouchers />;
      case 'supplier_payment_vouchers': return <SupplierPaymentVouchers />;
      case 'issued_cheques': return <IssuedCheques initialTab="all" />;
      case 'create_issued_cheque': return <IssuedCheques initialTab="create_supplier" />;
      case 'create_other_cheque': return <IssuedCheques initialTab="create_other" />;
      case 'received_cheques': return <ReceivedCheques initialTab="all" />;
      case 'receive_customer_cheque': return <ReceivedCheques initialTab="receive_customer" />;
      case 'receive_other_cheque': return <ReceivedCheques initialTab="receive_other" />;
      case 'egyptian_banks': return <EgyptianBanks />;
      case 'returns': return <Returns />;
      case 'purchase_returns': return <PurchaseReturns />;
      case 'sales_import': return <DocumentImport type="sales" />;
      case 'purchases_import': return <DocumentImport type="purchases" />;
      case 'customer_discounts': return <CustomerDiscounts />;
      case 'supplier_discounts': return <SupplierDiscounts />;
      case 'customer_settlements': return <CustomerSettlements />;
      case 'supplier_settlements': return <SupplierSettlements />;
      case 'cash_transfers': return <CashTransfers />;
      case 'warehouse_transfers': return <WarehouseTransfers />;
      case 'opening_stock_balances': return <OpeningStockBalances />;
      case 'stock_adjustments': return <StockAdjustments />;
      case 'users': return <Users />;
      case 'customer_statement': return <CustomerStatement />;
      case 'supplier_statement': return <SupplierStatement />;
      case 'stock_card_report': return <StockCardReport />;
      case 'stock_balances_report': return <StockBalancesReport />;
      case 'general_stock_movements_report': return <GeneralStockMovementsReport />;
      case 'customer_balances': return <CustomerBalances />;
      case 'supplier_balances': return <SupplierBalances />;
      case 'customer_aging_report': return <AgingReport initialType="customer" />;
      case 'supplier_aging_report': return <AgingReport initialType="supplier" />;
      case 'aging_report': return <AgingReport />;
      case 'sales_report': return <SalesReport />;
      case 'expenses_report': return <ExpensesReport />;
      // case 'cash_report': return <CashReport />;
      case 'cash_as_of_balances': return <CashAsOfBalances />;
      case 'cash_balances': return <CashBalances />;
      case 'account_types': return <AccountTypes />;
      case 'accounts': return <Accounts />;
      case 'chart_of_accounts': return <ChartOfAccounts />;
      case 'journal_entries': return <JournalEntries />;
      case 'detailed_journal_entries': return <DetailedJournalEntries />;
      case 'create_journal_entry': return <CreateJournalEntry />;
      case 'general_ledger_report': return <GeneralLedger />;
      case 'trial_balance': return <TrialBalance />;
      case 'income_statement': return <IncomeStatement />;
      case 'balance_sheet': return <BalanceSheet />;
      case 'cash_flow_statement': return <CashFlowStatement />;
      case 'discount_settings': return <DiscountSettings />;
      case 'default_accounts_settings': return <DefaultAccountsSettings />;
      case 'backup_restore': return <BackupRestore />;
      case 'period_closing': return <PeriodClosing />;
      case 'integrity_dashboard': return <IntegrityDashboard />;
      case 'activity_log': return <ActivityLogPage />;
      case 'activity_log_cancellations': return <ActivityLogCancellationsPage />;
      case 'activity_log_modifications': return <ActivityLogModificationsPage />;
      case 'activity_log_modifications_posting': return <ActivityLogModificationsPage initialSection="posting" />;
      case 'activity_log_modifications_operational': return <ActivityLogModificationsPage initialSection="operational" />;
      case 'activity_log_modifications_master': return <ActivityLogModificationsPage initialSection="master" />;
      case 'activity_log_views': return <ActivityLogViewsPage />;
      case 'activity_log_prints': return <ActivityLogPrintsPage />;
      case 'company_settings': return <CompanySettings />;
      case 'currency_settings': return <CurrencySettings />;
      case 'eta_settings': return <EtaSettings />;
      case 'currencies': return <Currencies />;
      case 'operation_categories': return <OperationCategories />;
      case 'operation_fields': return <OperationFields />;
      case 'operations': return <Operations />;
      case 'departments': return <Departments />;
      case 'cost_centers': return <CostCenters />;
      case 'system_check': return <SystemCheck />;
      case 'data_counts_values': return <DataCountsValues />;
      case 'templates': return <Templates initialView="list" />;
      case 'create_template': return <Templates initialView="create" />;
      case 'pos_connected_branches': return <PosConnectedBranches />;
      case 'pos_branch_linking': return <PosBranchLinking />;
      case 'eta_dashboard': return <EtaDashboard />;
      case 'eta_received_invoices': return <EtaReceivedInvoices />;
      case 'eta_detailed_invoices': return <EtaDetailedInvoices />;
      case 'eta_supplier_mapping': return <EtaSupplierMapping />;
      case 'eta_item_mapping': return <EtaItemMapping />;
      case 'eta_sent_item_mapping': return <EtaSentItemMapping />;
      case 'eta_tax_types': return <EtaTaxTypesGuide />;
      case 'ifrs_guide': return <IfrsGuide />;
      case 'fixed_assets': return <FixedAssets initialTab="register" />;
      case 'asset_categories': return <FixedAssets initialTab="categories" />;
      case 'asset_depreciation': return <FixedAssets initialTab="depreciation" />;
      case 'fixed_assets_reports': return <FixedAssets initialTab="reports" />;
      default: return <Dashboard />;
    }
  }
}

