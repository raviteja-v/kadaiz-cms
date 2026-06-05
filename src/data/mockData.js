// Centralised mock data for the dashboard. In a real app this would come from
// an API via axios; the shapes here mirror what such endpoints would return.

export const summary = [
  {
    key: 'balance',
    label: 'Balance',
    value: '$2190.19',
    icon: 'wallet',
    highlight: true,
  },
  { key: 'income', label: 'Income', value: '$21.30', icon: 'income' },
  { key: 'savings', label: 'Savings', value: '$1875.10', icon: 'savings' },
  { key: 'expenses', label: 'Expenses', value: '$19.112', icon: 'expenses' },
]

export const financeTrend = [
  { day: '01', income: 200, outcome: 1750 },
  { day: '05', income: 700, outcome: 3420 },
  { day: '10', income: 1200, outcome: 1500 },
  { day: '15', income: 1850, outcome: 1850 },
  { day: '20', income: 2600, outcome: 1450 },
  { day: '25', income: 3100, outcome: 2050 },
  { day: '30', income: 3450, outcome: 950 },
]

export const expenseBreakdown = [
  { name: 'Shopping', value: 38, color: '#1E2A78' },
  { name: 'Workspace', value: 27, color: '#3156E8' },
  { name: 'Food', value: 22, color: '#7C93F2' },
  { name: 'Entertainments', value: 13, color: '#C4D0FA' },
]

export const expenseTotals = [
  { label: 'Daily', value: '$573.12' },
  { label: 'Weekly', value: '$4,791' },
  { label: 'Monthly', value: '$19,112' },
]

export const transactions = [
  {
    id: 1,
    customer: 'Cameron Williamson',
    avatar: 'https://i.pravatar.cc/80?img=12',
    merchant: 'Figma',
    date: '12/02/22',
    time: '10:37:19 AM',
    amount: 17.12,
    status: 'Pending',
  },
  {
    id: 2,
    customer: 'Courtney Henry',
    avatar: 'https://i.pravatar.cc/80?img=33',
    merchant: 'Netflix',
    date: '11/02/22',
    time: '12:22:21 AM',
    amount: 10.21,
    status: 'Completed',
  },
  {
    id: 3,
    customer: 'Eleanor Pena',
    avatar: 'https://i.pravatar.cc/80?img=15',
    merchant: 'Spotify',
    date: '10/02/22',
    time: '10:11:39 AM',
    amount: 12.18,
    status: 'Completed',
  },
  {
    id: 4,
    customer: 'Jane Cooper',
    avatar: 'https://i.pravatar.cc/80?img=5',
    merchant: 'Amazon',
    date: '09/02/22',
    time: '08:45:02 AM',
    amount: 84.9,
    status: 'Failed',
  },
  {
    id: 5,
    customer: 'Wade Warren',
    avatar: 'https://i.pravatar.cc/80?img=8',
    merchant: 'Adobe',
    date: '08/02/22',
    time: '06:30:11 PM',
    amount: 52.99,
    status: 'Completed',
  },
  {
    id: 6,
    customer: 'Brooklyn Simmons',
    avatar: 'https://i.pravatar.cc/80?img=20',
    merchant: 'Uber',
    date: '07/02/22',
    time: '09:14:55 AM',
    amount: 23.4,
    status: 'Pending',
  },
  {
    id: 7,
    customer: 'Devon Lane',
    avatar: 'https://i.pravatar.cc/80?img=51',
    merchant: 'Slack',
    date: '06/02/22',
    time: '02:05:47 PM',
    amount: 8.0,
    status: 'Completed',
  },
]

export const contacts = [
  { id: 1, name: 'Annette', avatar: 'https://i.pravatar.cc/80?img=47' },
  { id: 2, name: 'Kristin', avatar: 'https://i.pravatar.cc/80?img=45' },
  { id: 3, name: 'Cody', avatar: 'https://i.pravatar.cc/80?img=11' },
  { id: 4, name: 'Theresa', avatar: 'https://i.pravatar.cc/80?img=32' },
  { id: 5, name: 'Marvin', avatar: 'https://i.pravatar.cc/80?img=14' },
  { id: 6, name: 'Jacob', avatar: 'https://i.pravatar.cc/80?img=60' },
]

export const card = {
  bank: 'mandiri',
  number: '0818 7183 0713 2514',
  expires: '07/10',
  brand: 'VISA',
  balance: '$2190.19',
  currency: 'USD / US Dollar',
  status: 'Active',
  up: '9.14%',
  down: '8.39%',
}
