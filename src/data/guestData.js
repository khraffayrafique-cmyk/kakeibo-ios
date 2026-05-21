// Guest mode demo data — full year 2026
// Income ~500k PKR/month, total expenses ~290-300k (fixed ~160k + variable ~130-140k)

// ─── FIXED EXPENSES per month (month = 0-indexed, year = 2026) ─────────────
const FIXED_TEMPLATE = [
  { name: 'Rent',             amount: 65000, category: 'other' },
  { name: 'Car Installment',  amount: 45000, category: 'vehicle_maintenance' },
  { name: 'Loan Repayment',   amount: 25000, category: 'loans' },
  { name: 'Electricity Bill', amount: 12000, category: 'other' },
  { name: 'Internet',         amount: 4500,  category: 'other' },
  { name: 'Gas Bill',         amount: 3500,  category: 'other' },
  { name: 'Gym Membership',   amount: 5000,  category: 'leisure' },
];

export const guestFixedExpenses = Array.from({ length: 12 }, (_, m) =>
  FIXED_TEMPLATE.map((exp, i) => ({
    ...exp,
    id: `gf-${m}-${i}`,
    month: m,
    year: 2026,
  }))
).flat();

// ─── VARIABLE TRANSACTIONS (all 12 months) ─────────────────────────────────
export const guestTransactions = [

  // ════════════════════════════════════════════════════════════════
  // JANUARY 2026  — income 500k, variable ~132k
  // ════════════════════════════════════════════════════════════════
  { id: 'jan-inc-1', type: 'income',  date: '2026-01-01', amount: 500000, category: 'salary',              description: 'Monthly Salary' },

  { id: 'jan-1',  type: 'expense', date: '2026-01-01', amount: 7200,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'jan-2',  type: 'expense', date: '2026-01-02', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jan-3',  type: 'expense', date: '2026-01-03', amount: 5500,  category: 'medical',             description: 'Doctor + flu medicine' },
  { id: 'jan-4',  type: 'expense', date: '2026-01-05', amount: 3200,  category: 'eating_out',          description: 'Family dinner' },
  { id: 'jan-5',  type: 'expense', date: '2026-01-07', amount: 3500,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'jan-6',  type: 'expense', date: '2026-01-09', amount: 7500,  category: 'vehicle_maintenance', description: 'Car service' },
  { id: 'jan-7',  type: 'expense', date: '2026-01-10', amount: 1800,  category: 'eating_out',          description: 'Lunch out' },
  { id: 'jan-8',  type: 'expense', date: '2026-01-12', amount: 2800,  category: 'grocery',             description: 'Grocery' },
  { id: 'jan-9',  type: 'expense', date: '2026-01-14', amount: 8000,  category: 'leisure',             description: 'Sports shoes' },
  { id: 'jan-10', type: 'expense', date: '2026-01-15', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jan-11', type: 'expense', date: '2026-01-16', amount: 2500,  category: 'eating_out',          description: 'Dinner' },
  { id: 'jan-12', type: 'expense', date: '2026-01-18', amount: 3200,  category: 'grocery',             description: 'Grocery' },
  { id: 'jan-13', type: 'expense', date: '2026-01-20', amount: 2500,  category: 'grooming',            description: 'Haircut' },
  { id: 'jan-14', type: 'expense', date: '2026-01-21', amount: 4500,  category: 'gifts',               description: 'Birthday gift' },
  { id: 'jan-15', type: 'expense', date: '2026-01-22', amount: 5500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jan-16', type: 'expense', date: '2026-01-23', amount: 2000,  category: 'eating_out',          description: 'Breakfast' },
  { id: 'jan-17', type: 'expense', date: '2026-01-24', amount: 2800,  category: 'medical',             description: 'Pharmacy' },
  { id: 'jan-18', type: 'expense', date: '2026-01-25', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'jan-19', type: 'expense', date: '2026-01-26', amount: 5000,  category: 'leisure',             description: 'Bowling + food' },
  { id: 'jan-20', type: 'expense', date: '2026-01-27', amount: 6000,  category: 'traveling',           description: 'Weekend trip' },
  { id: 'jan-21', type: 'expense', date: '2026-01-28', amount: 8000,  category: 'other',               description: 'Household items' },
  { id: 'jan-22', type: 'expense', date: '2026-01-30', amount: 2500,  category: 'grocery',             description: 'Grocery' },
  { id: 'jan-23', type: 'expense', date: '2026-01-31', amount: 3000,  category: 'eating_out',          description: 'Dinner out' },

  // ════════════════════════════════════════════════════════════════
  // FEBRUARY 2026 — income 500k, variable ~135k
  // ════════════════════════════════════════════════════════════════
  { id: 'feb-inc-1', type: 'income',  date: '2026-02-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },

  { id: 'feb-1',  type: 'expense', date: '2026-02-01', amount: 7800,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'feb-2',  type: 'expense', date: '2026-02-02', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'feb-3',  type: 'expense', date: '2026-02-03', amount: 3500,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'feb-4',  type: 'expense', date: '2026-02-04', amount: 2800,  category: 'grocery',             description: 'Grocery' },
  { id: 'feb-5',  type: 'expense', date: '2026-02-05', amount: 9500,  category: 'vehicle_maintenance', description: 'Tyre change' },
  { id: 'feb-6',  type: 'expense', date: '2026-02-07', amount: 2200,  category: 'eating_out',          description: 'Brunch' },
  { id: 'feb-7',  type: 'expense', date: '2026-02-08', amount: 4500,  category: 'medical',             description: 'Doctor visit + tests' },
  { id: 'feb-9',  type: 'expense', date: '2026-02-10', amount: 3500,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'feb-10', type: 'expense', date: '2026-02-12', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'feb-11', type: 'expense', date: '2026-02-13', amount: 12000, category: 'gifts',               description: "Valentine's gifts & dinner" },
  { id: 'feb-12', type: 'expense', date: '2026-02-14', amount: 5500,  category: 'eating_out',          description: "Valentine's dinner" },
  { id: 'feb-13', type: 'expense', date: '2026-02-15', amount: 3200,  category: 'grocery',             description: 'Grocery' },
  { id: 'feb-14', type: 'expense', date: '2026-02-17', amount: 2500,  category: 'grooming',            description: 'Haircut + grooming' },
  { id: 'feb-15', type: 'expense', date: '2026-02-18', amount: 7500,  category: 'leisure',             description: 'Padel + gym gear' },
  { id: 'feb-16', type: 'expense', date: '2026-02-20', amount: 5500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'feb-17', type: 'expense', date: '2026-02-21', amount: 4200,  category: 'grocery',             description: 'Grocery' },
  { id: 'feb-18', type: 'expense', date: '2026-02-22', amount: 3000,  category: 'eating_out',          description: 'Sunday lunch' },
  { id: 'feb-19', type: 'expense', date: '2026-02-24', amount: 8000,  category: 'other',               description: 'Online shopping' },
  { id: 'feb-20', type: 'expense', date: '2026-02-25', amount: 2800,  category: 'grocery',             description: 'Grocery' },
  { id: 'feb-21', type: 'expense', date: '2026-02-26', amount: 5000,  category: 'traveling',           description: 'Day trip fuel + toll' },
  { id: 'feb-22', type: 'expense', date: '2026-02-27', amount: 2000,  category: 'eating_out',          description: 'Breakfast' },
  { id: 'feb-23', type: 'expense', date: '2026-02-28', amount: 3500,  category: 'leisure',             description: 'Cinema tickets' },

  // ════════════════════════════════════════════════════════════════
  // MARCH 2026 — income 582k (bonus month), variable ~140k
  // ════════════════════════════════════════════════════════════════
  { id: 'mar-inc-1', type: 'income',  date: '2026-03-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },
  { id: 'mar-inc-2', type: 'income',  date: '2026-03-01', amount: 82000,  category: 'bonus',            description: 'Annual Performance Bonus' },

  { id: 'mar-1',  type: 'expense', date: '2026-03-01', amount: 8500,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'mar-2',  type: 'expense', date: '2026-03-02', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'mar-3',  type: 'expense', date: '2026-03-03', amount: 3500,  category: 'eating_out',          description: 'Dinner' },
  { id: 'mar-4',  type: 'expense', date: '2026-03-04', amount: 14500, category: 'other',               description: 'Eid clothes shopping' },
  { id: 'mar-5',  type: 'expense', date: '2026-03-05', amount: 3200,  category: 'grocery',             description: 'Grocery' },
  { id: 'mar-6',  type: 'expense', date: '2026-03-07', amount: 9500,  category: 'vehicle_maintenance', description: 'Full car service' },
  { id: 'mar-7',  type: 'expense', date: '2026-03-08', amount: 4500,  category: 'eating_out',          description: 'Family outing' },
  { id: 'mar-8',  type: 'expense', date: '2026-03-10', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'mar-9',  type: 'expense', date: '2026-03-11', amount: 3800,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'mar-10', type: 'expense', date: '2026-03-12', amount: 18000, category: 'traveling',           description: 'Lahore trip (fuel + toll + hotel)' },
  { id: 'mar-11', type: 'expense', date: '2026-03-14', amount: 2800,  category: 'eating_out',          description: 'Lunch out' },
  { id: 'mar-12', type: 'expense', date: '2026-03-15', amount: 3000,  category: 'grooming',            description: 'Grooming (family)' },
  { id: 'mar-13', type: 'expense', date: '2026-03-16', amount: 4200,  category: 'grocery',             description: 'Grocery' },
  { id: 'mar-14', type: 'expense', date: '2026-03-17', amount: 10000, category: 'gifts',               description: 'Eidi gifts' },
  { id: 'mar-15', type: 'expense', date: '2026-03-18', amount: 5500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'mar-16', type: 'expense', date: '2026-03-20', amount: 6000,  category: 'leisure',             description: 'Cricket shoes + shirt' },
  { id: 'mar-17', type: 'expense', date: '2026-03-22', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'mar-18', type: 'expense', date: '2026-03-24', amount: 3200,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'mar-19', type: 'expense', date: '2026-03-25', amount: 4000,  category: 'medical',             description: 'Doctor + pharmacy' },
  { id: 'mar-20', type: 'expense', date: '2026-03-26', amount: 3500,  category: 'grocery',             description: 'Grocery' },
  { id: 'mar-21', type: 'expense', date: '2026-03-28', amount: 5000,  category: 'leisure',             description: 'Padel session x2' },
  { id: 'mar-22', type: 'expense', date: '2026-03-30', amount: 2800,  category: 'eating_out',          description: 'Sunday brunch' },

  // ════════════════════════════════════════════════════════════════
  // APRIL 2026 — income 505k, variable ~135k
  // ════════════════════════════════════════════════════════════════
  { id: 'apr-inc-1', type: 'income',  date: '2026-04-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },
  { id: 'apr-inc-2', type: 'income',  date: '2026-04-05', amount: 5000,   category: 'other_income',     description: 'Freelance Project' },

  { id: 'apr-1',  type: 'expense', date: '2026-04-01', amount: 7500,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'apr-2',  type: 'expense', date: '2026-04-01', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'apr-3',  type: 'expense', date: '2026-04-02', amount: 5800,  category: 'eating_out',          description: 'Family dinner' },
  { id: 'apr-4',  type: 'expense', date: '2026-04-03', amount: 4500,  category: 'medical',             description: 'Doctor + lab tests' },
  { id: 'apr-5',  type: 'expense', date: '2026-04-03', amount: 2800,  category: 'grocery',             description: 'Vegetables & dairy' },
  { id: 'apr-6',  type: 'expense', date: '2026-04-04', amount: 8500,  category: 'vehicle_maintenance', description: 'Oil change' },
  { id: 'apr-7',  type: 'expense', date: '2026-04-04', amount: 2200,  category: 'eating_out',          description: 'Lunch + coffee' },
  { id: 'apr-8',  type: 'expense', date: '2026-04-05', amount: 3200,  category: 'leisure',             description: 'Cinema (x4 tickets)' },
  { id: 'apr-9',  type: 'expense', date: '2026-04-05', amount: 3500,  category: 'grocery',             description: 'Grocery' },
  { id: 'apr-10', type: 'expense', date: '2026-04-05', amount: 2500,  category: 'grooming',            description: 'Haircut & trim' },
  { id: 'apr-11', type: 'expense', date: '2026-04-06', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'apr-12', type: 'expense', date: '2026-04-06', amount: 5500,  category: 'gifts',               description: 'Birthday gift' },
  { id: 'apr-13', type: 'expense', date: '2026-04-07', amount: 2800,  category: 'eating_out',          description: 'Brunch' },
  { id: 'apr-14', type: 'expense', date: '2026-04-07', amount: 4200,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'apr-15', type: 'expense', date: '2026-04-08', amount: 3000,  category: 'leisure',             description: 'Padel session' },
  { id: 'apr-16', type: 'expense', date: '2026-04-08', amount: 2200,  category: 'medical',             description: 'Pharmacy' },
  { id: 'apr-17', type: 'expense', date: '2026-04-09', amount: 14500, category: 'other',               description: 'Clothes & accessories' },
  { id: 'apr-18', type: 'expense', date: '2026-04-09', amount: 3200,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'apr-19', type: 'expense', date: '2026-04-10', amount: 9500,  category: 'traveling',           description: 'Road trip (fuel + toll)' },
  { id: 'apr-20', type: 'expense', date: '2026-04-10', amount: 2500,  category: 'eating_out',          description: 'Dhaba dinner' },
  { id: 'apr-21', type: 'expense', date: '2026-04-11', amount: 4800,  category: 'grocery',             description: 'Grocery' },
  { id: 'apr-22', type: 'expense', date: '2026-04-11', amount: 5500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'apr-23', type: 'expense', date: '2026-04-11', amount: 6500,  category: 'gifts',               description: 'Wedding gift' },
  { id: 'apr-24', type: 'expense', date: '2026-04-11', amount: 8000,  category: 'leisure',             description: 'Cricket gear' },
  { id: 'apr-25', type: 'expense', date: '2026-04-11', amount: 3500,  category: 'grooming',            description: 'Salon (family)' },
  { id: 'apr-26', type: 'expense', date: '2026-04-11', amount: 4000,  category: 'vehicle_maintenance', description: 'Car wash & detailing' },

  // ════════════════════════════════════════════════════════════════
  // MAY 2026 — income 500k, variable ~128k
  // ════════════════════════════════════════════════════════════════
  { id: 'may-inc-1', type: 'income',  date: '2026-05-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },

  { id: 'may-1',  type: 'expense', date: '2026-05-01', amount: 7200,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'may-2',  type: 'expense', date: '2026-05-02', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'may-3',  type: 'expense', date: '2026-05-03', amount: 3500,  category: 'eating_out',          description: 'Dinner' },
  { id: 'may-4',  type: 'expense', date: '2026-05-04', amount: 2500,  category: 'grocery',             description: 'Grocery' },
  { id: 'may-5',  type: 'expense', date: '2026-05-06', amount: 3800,  category: 'medical',             description: 'Doctor + medicine' },
  { id: 'may-6',  type: 'expense', date: '2026-05-07', amount: 2200,  category: 'eating_out',          description: 'Brunch' },
  { id: 'may-7',  type: 'expense', date: '2026-05-08', amount: 5500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'may-8',  type: 'expense', date: '2026-05-09', amount: 3200,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'may-9',  type: 'expense', date: '2026-05-10', amount: 6000,  category: 'leisure',             description: 'Padel + sports' },
  { id: 'may-10', type: 'expense', date: '2026-05-12', amount: 2800,  category: 'eating_out',          description: 'Lunch out' },
  { id: 'may-11', type: 'expense', date: '2026-05-14', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'may-12', type: 'expense', date: '2026-05-15', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'may-13', type: 'expense', date: '2026-05-16', amount: 4000,  category: 'gifts',               description: 'Mother\'s Day gift' },
  { id: 'may-14', type: 'expense', date: '2026-05-17', amount: 3200,  category: 'eating_out',          description: 'Family dinner' },
  { id: 'may-15', type: 'expense', date: '2026-05-18', amount: 2500,  category: 'grooming',            description: 'Haircut' },
  { id: 'may-16', type: 'expense', date: '2026-05-20', amount: 4200,  category: 'grocery',             description: 'Grocery' },
  { id: 'may-17', type: 'expense', date: '2026-05-21', amount: 7500,  category: 'other',               description: 'Household appliance' },
  { id: 'may-18', type: 'expense', date: '2026-05-22', amount: 5500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'may-19', type: 'expense', date: '2026-05-24', amount: 8000,  category: 'traveling',           description: 'Murree weekend trip' },
  { id: 'may-20', type: 'expense', date: '2026-05-25', amount: 3500,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'may-21', type: 'expense', date: '2026-05-27', amount: 3500,  category: 'grocery',             description: 'Grocery' },
  { id: 'may-22', type: 'expense', date: '2026-05-29', amount: 5500,  category: 'vehicle_maintenance', description: 'Car wash + minor repair' },
  { id: 'may-23', type: 'expense', date: '2026-05-31', amount: 3000,  category: 'leisure',             description: 'Cinema' },

  // ════════════════════════════════════════════════════════════════
  // JUNE 2026 — income 500k, variable ~132k (AC season starts)
  // ════════════════════════════════════════════════════════════════
  { id: 'jun-inc-1', type: 'income',  date: '2026-06-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },
  { id: 'jun-inc-2', type: 'income',  date: '2026-06-15', amount: 8000,   category: 'refund',           description: 'Insurance refund' },

  { id: 'jun-1',  type: 'expense', date: '2026-06-01', amount: 7500,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'jun-2',  type: 'expense', date: '2026-06-02', amount: 7000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jun-3',  type: 'expense', date: '2026-06-03', amount: 4000,  category: 'eating_out',          description: 'Dinner' },
  { id: 'jun-4',  type: 'expense', date: '2026-06-04', amount: 3200,  category: 'grocery',             description: 'Grocery' },
  { id: 'jun-5',  type: 'expense', date: '2026-06-05', amount: 12000, category: 'other',               description: 'AC maintenance & gas refill' },
  { id: 'jun-6',  type: 'expense', date: '2026-06-07', amount: 2500,  category: 'eating_out',          description: 'Brunch' },
  { id: 'jun-7',  type: 'expense', date: '2026-06-08', amount: 3500,  category: 'medical',             description: 'Doctor + medicine' },
  { id: 'jun-8',  type: 'expense', date: '2026-06-10', amount: 4200,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'jun-9',  type: 'expense', date: '2026-06-11', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jun-10', type: 'expense', date: '2026-06-13', amount: 3000,  category: 'leisure',             description: 'Padel session' },
  { id: 'jun-11', type: 'expense', date: '2026-06-14', amount: 2800,  category: 'eating_out',          description: 'Lunch' },
  { id: 'jun-12', type: 'expense', date: '2026-06-15', amount: 3500,  category: 'grocery',             description: 'Grocery' },
  { id: 'jun-13', type: 'expense', date: '2026-06-17', amount: 2500,  category: 'grooming',            description: 'Haircut' },
  { id: 'jun-14', type: 'expense', date: '2026-06-18', amount: 5500,  category: 'gifts',               description: 'Friend\'s wedding gift' },
  { id: 'jun-15', type: 'expense', date: '2026-06-20', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jun-16', type: 'expense', date: '2026-06-21', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'jun-17', type: 'expense', date: '2026-06-22', amount: 3500,  category: 'eating_out',          description: 'Family dinner' },
  { id: 'jun-18', type: 'expense', date: '2026-06-24', amount: 8000,  category: 'other',               description: 'Online shopping (clothes)' },
  { id: 'jun-19', type: 'expense', date: '2026-06-25', amount: 3000,  category: 'grocery',             description: 'Grocery' },
  { id: 'jun-20', type: 'expense', date: '2026-06-27', amount: 7000,  category: 'traveling',           description: 'Day trip + toll' },
  { id: 'jun-21', type: 'expense', date: '2026-06-28', amount: 5000,  category: 'vehicle_maintenance', description: 'Car wash + AC check' },
  { id: 'jun-22', type: 'expense', date: '2026-06-30', amount: 2800,  category: 'eating_out',          description: 'Dinner' },

  // ════════════════════════════════════════════════════════════════
  // JULY 2026 — income 500k, variable ~138k (peak summer)
  // ════════════════════════════════════════════════════════════════
  { id: 'jul-inc-1', type: 'income',  date: '2026-07-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },

  { id: 'jul-1',  type: 'expense', date: '2026-07-01', amount: 8000,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'jul-2',  type: 'expense', date: '2026-07-02', amount: 7000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jul-3',  type: 'expense', date: '2026-07-03', amount: 4500,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'jul-4',  type: 'expense', date: '2026-07-04', amount: 3200,  category: 'grocery',             description: 'Grocery' },
  { id: 'jul-5',  type: 'expense', date: '2026-07-05', amount: 5000,  category: 'medical',             description: 'Heatstroke medicine + doctor' },
  { id: 'jul-6',  type: 'expense', date: '2026-07-07', amount: 2800,  category: 'eating_out',          description: 'Lunch out' },
  { id: 'jul-7',  type: 'expense', date: '2026-07-08', amount: 7000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jul-8',  type: 'expense', date: '2026-07-10', amount: 4200,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'jul-9',  type: 'expense', date: '2026-07-11', amount: 9500,  category: 'other',               description: 'UPS battery replacement' },
  { id: 'jul-10', type: 'expense', date: '2026-07-12', amount: 3500,  category: 'eating_out',          description: 'Family outing' },
  { id: 'jul-11', type: 'expense', date: '2026-07-14', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'jul-12', type: 'expense', date: '2026-07-15', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jul-13', type: 'expense', date: '2026-07-16', amount: 5000,  category: 'leisure',             description: 'Padel + bowling' },
  { id: 'jul-14', type: 'expense', date: '2026-07-18', amount: 2500,  category: 'grooming',            description: 'Haircut + beard trim' },
  { id: 'jul-15', type: 'expense', date: '2026-07-19', amount: 3000,  category: 'eating_out',          description: 'Dinner' },
  { id: 'jul-16', type: 'expense', date: '2026-07-20', amount: 4000,  category: 'grocery',             description: 'Grocery' },
  { id: 'jul-17', type: 'expense', date: '2026-07-22', amount: 12000, category: 'traveling',           description: 'Nathiagali weekend (fuel + stay)' },
  { id: 'jul-18', type: 'expense', date: '2026-07-24', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'jul-19', type: 'expense', date: '2026-07-25', amount: 4000,  category: 'grocery',             description: 'Grocery' },
  { id: 'jul-20', type: 'expense', date: '2026-07-26', amount: 3200,  category: 'eating_out',          description: 'Brunch' },
  { id: 'jul-21', type: 'expense', date: '2026-07-28', amount: 5500,  category: 'vehicle_maintenance', description: 'Oil change + filters' },
  { id: 'jul-22', type: 'expense', date: '2026-07-30', amount: 3500,  category: 'gifts',               description: 'Birthday gift' },
  { id: 'jul-23', type: 'expense', date: '2026-07-31', amount: 2800,  category: 'eating_out',          description: 'Dinner out' },

  // ════════════════════════════════════════════════════════════════
  // AUGUST 2026 — income 510k, variable ~136k (Independence Day)
  // ════════════════════════════════════════════════════════════════
  { id: 'aug-inc-1', type: 'income',  date: '2026-08-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },
  { id: 'aug-inc-2', type: 'income',  date: '2026-08-01', amount: 10000,  category: 'other_income',     description: 'Freelance work' },

  { id: 'aug-1',  type: 'expense', date: '2026-08-01', amount: 7800,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'aug-2',  type: 'expense', date: '2026-08-02', amount: 7000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'aug-3',  type: 'expense', date: '2026-08-03', amount: 3500,  category: 'eating_out',          description: 'Dinner' },
  { id: 'aug-4',  type: 'expense', date: '2026-08-04', amount: 3000,  category: 'grocery',             description: 'Grocery' },
  { id: 'aug-5',  type: 'expense', date: '2026-08-06', amount: 4200,  category: 'medical',             description: 'Doctor + tests' },
  { id: 'aug-6',  type: 'expense', date: '2026-08-08', amount: 2500,  category: 'eating_out',          description: 'Lunch' },
  { id: 'aug-7',  type: 'expense', date: '2026-08-10', amount: 4500,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'aug-8',  type: 'expense', date: '2026-08-11', amount: 7000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'aug-9',  type: 'expense', date: '2026-08-13', amount: 6000,  category: 'gifts',               description: 'Independence Day decorations & gifts' },
  { id: 'aug-10', type: 'expense', date: '2026-08-14', amount: 8000,  category: 'leisure',             description: 'Independence Day celebrations' },
  { id: 'aug-11', type: 'expense', date: '2026-08-15', amount: 3200,  category: 'eating_out',          description: 'Family outing' },
  { id: 'aug-12', type: 'expense', date: '2026-08-16', amount: 3500,  category: 'grocery',             description: 'Grocery' },
  { id: 'aug-13', type: 'expense', date: '2026-08-18', amount: 2500,  category: 'grooming',            description: 'Haircut' },
  { id: 'aug-14', type: 'expense', date: '2026-08-20', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'aug-15', type: 'expense', date: '2026-08-21', amount: 4000,  category: 'grocery',             description: 'Grocery' },
  { id: 'aug-16', type: 'expense', date: '2026-08-22', amount: 10000, category: 'other',               description: 'Back to school supplies' },
  { id: 'aug-17', type: 'expense', date: '2026-08-23', amount: 3500,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'aug-18', type: 'expense', date: '2026-08-25', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'aug-19', type: 'expense', date: '2026-08-26', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'aug-20', type: 'expense', date: '2026-08-27', amount: 5000,  category: 'vehicle_maintenance', description: 'Car wash + tyre check' },
  { id: 'aug-21', type: 'expense', date: '2026-08-28', amount: 4000,  category: 'leisure',             description: 'Padel' },
  { id: 'aug-22', type: 'expense', date: '2026-08-30', amount: 8000,  category: 'traveling',           description: 'Road trip' },
  { id: 'aug-23', type: 'expense', date: '2026-08-31', amount: 3500,  category: 'eating_out',          description: 'Dinner' },

  // ════════════════════════════════════════════════════════════════
  // SEPTEMBER 2026 — income 500k, variable ~130k
  // ════════════════════════════════════════════════════════════════
  { id: 'sep-inc-1', type: 'income',  date: '2026-09-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },

  { id: 'sep-1',  type: 'expense', date: '2026-09-01', amount: 7500,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'sep-2',  type: 'expense', date: '2026-09-02', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'sep-3',  type: 'expense', date: '2026-09-03', amount: 3500,  category: 'eating_out',          description: 'Dinner' },
  { id: 'sep-4',  type: 'expense', date: '2026-09-04', amount: 2800,  category: 'grocery',             description: 'Grocery' },
  { id: 'sep-5',  type: 'expense', date: '2026-09-05', amount: 3500,  category: 'medical',             description: 'Doctor visit' },
  { id: 'sep-6',  type: 'expense', date: '2026-09-07', amount: 8500,  category: 'other',               description: 'School fees & supplies' },
  { id: 'sep-7',  type: 'expense', date: '2026-09-08', amount: 2200,  category: 'eating_out',          description: 'Lunch out' },
  { id: 'sep-8',  type: 'expense', date: '2026-09-09', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'sep-9',  type: 'expense', date: '2026-09-10', amount: 3800,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'sep-10', type: 'expense', date: '2026-09-12', amount: 4500,  category: 'leisure',             description: 'Padel session' },
  { id: 'sep-11', type: 'expense', date: '2026-09-13', amount: 2800,  category: 'eating_out',          description: 'Brunch' },
  { id: 'sep-12', type: 'expense', date: '2026-09-15', amount: 4000,  category: 'grocery',             description: 'Grocery' },
  { id: 'sep-13', type: 'expense', date: '2026-09-16', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'sep-14', type: 'expense', date: '2026-09-17', amount: 2500,  category: 'grooming',            description: 'Haircut' },
  { id: 'sep-15', type: 'expense', date: '2026-09-18', amount: 4500,  category: 'gifts',               description: 'Gift' },
  { id: 'sep-16', type: 'expense', date: '2026-09-20', amount: 3200,  category: 'eating_out',          description: 'Family dinner' },
  { id: 'sep-17', type: 'expense', date: '2026-09-21', amount: 4200,  category: 'grocery',             description: 'Grocery' },
  { id: 'sep-18', type: 'expense', date: '2026-09-23', amount: 7000,  category: 'traveling',           description: 'Weekend trip' },
  { id: 'sep-19', type: 'expense', date: '2026-09-25', amount: 5500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'sep-20', type: 'expense', date: '2026-09-26', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'sep-21', type: 'expense', date: '2026-09-27', amount: 5000,  category: 'vehicle_maintenance', description: 'Service + oil change' },
  { id: 'sep-22', type: 'expense', date: '2026-09-29', amount: 2800,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'sep-23', type: 'expense', date: '2026-09-30', amount: 3000,  category: 'leisure',             description: 'Cinema' },

  // ════════════════════════════════════════════════════════════════
  // OCTOBER 2026 — income 500k, variable ~130k
  // ════════════════════════════════════════════════════════════════
  { id: 'oct-inc-1', type: 'income',  date: '2026-10-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },

  { id: 'oct-1',  type: 'expense', date: '2026-10-01', amount: 7200,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'oct-2',  type: 'expense', date: '2026-10-02', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'oct-3',  type: 'expense', date: '2026-10-03', amount: 3200,  category: 'eating_out',          description: 'Dinner' },
  { id: 'oct-4',  type: 'expense', date: '2026-10-04', amount: 2800,  category: 'grocery',             description: 'Grocery' },
  { id: 'oct-5',  type: 'expense', date: '2026-10-05', amount: 4200,  category: 'medical',             description: 'Doctor + medicine' },
  { id: 'oct-6',  type: 'expense', date: '2026-10-07', amount: 2500,  category: 'eating_out',          description: 'Lunch' },
  { id: 'oct-7',  type: 'expense', date: '2026-10-08', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'oct-8',  type: 'expense', date: '2026-10-09', amount: 3500,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'oct-9',  type: 'expense', date: '2026-10-10', amount: 6000,  category: 'leisure',             description: 'Padel + dinner' },
  { id: 'oct-10', type: 'expense', date: '2026-10-11', amount: 3000,  category: 'eating_out',          description: 'Brunch' },
  { id: 'oct-11', type: 'expense', date: '2026-10-13', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'oct-12', type: 'expense', date: '2026-10-15', amount: 5500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'oct-13', type: 'expense', date: '2026-10-16', amount: 9500,  category: 'other',               description: 'Winter clothes' },
  { id: 'oct-14', type: 'expense', date: '2026-10-17', amount: 2500,  category: 'grooming',            description: 'Haircut' },
  { id: 'oct-15', type: 'expense', date: '2026-10-18', amount: 3500,  category: 'eating_out',          description: 'Family dinner' },
  { id: 'oct-16', type: 'expense', date: '2026-10-20', amount: 4200,  category: 'grocery',             description: 'Grocery' },
  { id: 'oct-17', type: 'expense', date: '2026-10-22', amount: 5500,  category: 'gifts',               description: 'Wedding gift' },
  { id: 'oct-18', type: 'expense', date: '2026-10-23', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'oct-19', type: 'expense', date: '2026-10-24', amount: 9000,  category: 'traveling',           description: 'Lahore trip' },
  { id: 'oct-20', type: 'expense', date: '2026-10-25', amount: 3500,  category: 'grocery',             description: 'Grocery' },
  { id: 'oct-21', type: 'expense', date: '2026-10-27', amount: 4500,  category: 'vehicle_maintenance', description: 'Pre-winter car check' },
  { id: 'oct-22', type: 'expense', date: '2026-10-29', amount: 2800,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'oct-23', type: 'expense', date: '2026-10-31', amount: 4000,  category: 'leisure',             description: 'Sports gear' },

  // ════════════════════════════════════════════════════════════════
  // NOVEMBER 2026 — income 500k, variable ~135k (wedding season)
  // ════════════════════════════════════════════════════════════════
  { id: 'nov-inc-1', type: 'income',  date: '2026-11-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },

  { id: 'nov-1',  type: 'expense', date: '2026-11-01', amount: 7800,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'nov-2',  type: 'expense', date: '2026-11-02', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'nov-3',  type: 'expense', date: '2026-11-03', amount: 4000,  category: 'eating_out',          description: 'Dinner' },
  { id: 'nov-4',  type: 'expense', date: '2026-11-04', amount: 3200,  category: 'grocery',             description: 'Grocery' },
  { id: 'nov-5',  type: 'expense', date: '2026-11-05', amount: 3500,  category: 'medical',             description: 'Doctor + medicine' },
  { id: 'nov-6',  type: 'expense', date: '2026-11-07', amount: 14000, category: 'gifts',               description: 'Wedding gifts (x2 weddings)' },
  { id: 'nov-7',  type: 'expense', date: '2026-11-08', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'nov-8',  type: 'expense', date: '2026-11-09', amount: 4500,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'nov-9',  type: 'expense', date: '2026-11-11', amount: 12000, category: 'other',               description: 'Sherwani & formal wear (wedding)' },
  { id: 'nov-10', type: 'expense', date: '2026-11-12', amount: 5000,  category: 'eating_out',          description: 'Wedding events dinners' },
  { id: 'nov-11', type: 'expense', date: '2026-11-13', amount: 3200,  category: 'grocery',             description: 'Grocery' },
  { id: 'nov-12', type: 'expense', date: '2026-11-15', amount: 3500,  category: 'grooming',            description: 'Grooming (wedding season)' },
  { id: 'nov-13', type: 'expense', date: '2026-11-16', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'nov-14', type: 'expense', date: '2026-11-18', amount: 4200,  category: 'grocery',             description: 'Grocery' },
  { id: 'nov-15', type: 'expense', date: '2026-11-19', amount: 3500,  category: 'eating_out',          description: 'Family dinner' },
  { id: 'nov-16', type: 'expense', date: '2026-11-21', amount: 5000,  category: 'leisure',             description: 'Padel + outing' },
  { id: 'nov-17', type: 'expense', date: '2026-11-22', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'nov-18', type: 'expense', date: '2026-11-23', amount: 10000, category: 'traveling',           description: 'Out of city for wedding' },
  { id: 'nov-19', type: 'expense', date: '2026-11-25', amount: 4000,  category: 'grocery',             description: 'Grocery' },
  { id: 'nov-20', type: 'expense', date: '2026-11-27', amount: 5000,  category: 'vehicle_maintenance', description: 'Oil change + brake check' },
  { id: 'nov-21', type: 'expense', date: '2026-11-28', amount: 3500,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'nov-22', type: 'expense', date: '2026-11-30', amount: 3500,  category: 'medical',             description: 'Pharmacy' },

  // ════════════════════════════════════════════════════════════════
  // DECEMBER 2026 — income 520k, variable ~140k (year-end)
  // ════════════════════════════════════════════════════════════════
  { id: 'dec-inc-1', type: 'income',  date: '2026-12-01', amount: 500000, category: 'salary',           description: 'Monthly Salary' },
  { id: 'dec-inc-2', type: 'income',  date: '2026-12-01', amount: 20000,  category: 'bonus',            description: 'Year-end Bonus' },

  { id: 'dec-1',  type: 'expense', date: '2026-12-01', amount: 8500,  category: 'grocery',             description: 'Monthly grocery run' },
  { id: 'dec-2',  type: 'expense', date: '2026-12-02', amount: 7000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'dec-3',  type: 'expense', date: '2026-12-03', amount: 4200,  category: 'eating_out',          description: 'Dinner' },
  { id: 'dec-4',  type: 'expense', date: '2026-12-04', amount: 3500,  category: 'grocery',             description: 'Grocery' },
  { id: 'dec-5',  type: 'expense', date: '2026-12-05', amount: 4500,  category: 'medical',             description: 'Winter check-up + medicine' },
  { id: 'dec-6',  type: 'expense', date: '2026-12-06', amount: 18000, category: 'gifts',               description: 'Year-end gifts (family)' },
  { id: 'dec-7',  type: 'expense', date: '2026-12-07', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'dec-8',  type: 'expense', date: '2026-12-08', amount: 4500,  category: 'grocery',             description: 'Weekly grocery' },
  { id: 'dec-9',  type: 'expense', date: '2026-12-10', amount: 14000, category: 'other',               description: 'Winter clothes & jackets' },
  { id: 'dec-10', type: 'expense', date: '2026-12-11', amount: 3800,  category: 'eating_out',          description: 'Lunch + dessert' },
  { id: 'dec-12', type: 'expense', date: '2026-12-13', amount: 4000,  category: 'grocery',             description: 'Grocery' },
  { id: 'dec-13', type: 'expense', date: '2026-12-14', amount: 6500,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'dec-14', type: 'expense', date: '2026-12-15', amount: 3500,  category: 'grooming',            description: 'Year-end grooming' },
  { id: 'dec-15', type: 'expense', date: '2026-12-17', amount: 5000,  category: 'eating_out',          description: 'Family outing' },
  { id: 'dec-16', type: 'expense', date: '2026-12-18', amount: 4500,  category: 'grocery',             description: 'Grocery' },
  { id: 'dec-17', type: 'expense', date: '2026-12-19', amount: 6000,  category: 'leisure',             description: 'Year-end dinner + activity' },
  { id: 'dec-18', type: 'expense', date: '2026-12-21', amount: 6000,  category: 'vehicle_fuel',        description: 'Fuel' },
  { id: 'dec-19', type: 'expense', date: '2026-12-23', amount: 15000, category: 'traveling',           description: 'Murree New Year trip' },
  { id: 'dec-20', type: 'expense', date: '2026-12-24', amount: 4000,  category: 'grocery',             description: 'Grocery' },
  { id: 'dec-21', type: 'expense', date: '2026-12-26', amount: 6000,  category: 'vehicle_maintenance', description: 'Year-end service' },
  { id: 'dec-22', type: 'expense', date: '2026-12-28', amount: 3500,  category: 'eating_out',          description: 'Dinner out' },
  { id: 'dec-23', type: 'expense', date: '2026-12-31', amount: 5000,  category: 'leisure',             description: 'New Year\'s Eve celebration' },
];
