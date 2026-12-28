// src/pages/DashboardPage.jsx
import ExpenseForm from '../features/ExpenseForm';
import ExpenseHistory from '../features/ExpenseHistory';
import DashboardHeader from '../components/DashboardHeader';

const DashboardPage = () => {
  return (
    <div>
      <DashboardHeader />
      <div className="dashboard-layout">
        <ExpenseForm />
        <ExpenseHistory />
      </div>
    </div>
  );
};

export default DashboardPage;
