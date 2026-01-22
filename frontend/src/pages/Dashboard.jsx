import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { statsApi, salesApi, repairsApi } from '../lib/api';
import { 
    TrendingUp, 
    Package, 
    Users, 
    Wrench, 
    Receipt,
    AlertTriangle,
    CheckCircle2,
    Clock
} from 'lucide-react';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { Badge } from '../components/ui/badge';
import { format } from 'date-fns';
import { sq } from 'date-fns/locale';

const StatCard = ({ title, value, subtitle, icon: Icon, trend, color = "primary" }) => (
    <Card className="stat-card card-hover" data-testid={`stat-${title.toLowerCase().replace(/\s/g, '-')}`}>
        <CardContent className="p-6">
            <div className="flex items-start justify-between">
                <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <p className="text-3xl font-bold tracking-tight">{value}</p>
                    {subtitle && (
                        <p className="text-xs text-muted-foreground">{subtitle}</p>
                    )}
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${color}/10`}>
                    <Icon className={`h-6 w-6 text-${color}`} style={{ color: `hsl(var(--${color}))` }} />
                </div>
            </div>
            {trend !== undefined && (
                <div className="mt-4 flex items-center gap-1 text-sm">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-green-500 font-medium">+{trend}%</span>
                    <span className="text-muted-foreground">nga java e kaluar</span>
                </div>
            )}
        </CardContent>
    </Card>
);

const CHART_COLORS = ['#3b82f6', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

const categoryLabels = {
    riparim: 'Riparime',
    aksesor: 'Aksesore',
    pajisje_re: 'Pajisje të Reja'
};

const statusLabels = {
    ne_pritje: 'Në Pritje',
    ne_progress: 'Në Progres',
    perfunduar: 'Përfunduar',
    anuluar: 'Anuluar'
};

const statusColors = {
    ne_pritje: 'bg-yellow-500/20 text-yellow-500',
    ne_progress: 'bg-blue-500/20 text-blue-500',
    perfunduar: 'bg-green-500/20 text-green-500',
    anuluar: 'bg-red-500/20 text-red-500'
};

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [dailySales, setDailySales] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [recentSales, setRecentSales] = useState([]);
    const [recentRepairs, setRecentRepairs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [statsRes, dailyRes, categoryRes, salesRes, repairsRes] = await Promise.all([
                statsApi.getDashboard(),
                statsApi.getDailySales(7),
                statsApi.getSalesByCategory('week'),
                salesApi.getAll(),
                repairsApi.getAll()
            ]);

            setStats(statsRes.data);
            setDailySales(dailyRes.data.map(d => ({
                ...d,
                date: format(new Date(d.date), 'EEE', { locale: sq })
            })));
            setCategoryData(categoryRes.data.map(c => ({
                ...c,
                name: categoryLabels[c.category] || c.category
            })));
            setRecentSales(salesRes.data.slice(0, 5));
            setRecentRepairs(repairsRes.data.slice(0, 5));
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6" data-testid="dashboard">
            {/* Header */}
            <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight">Paneli Kryesor</h1>
                <p className="text-muted-foreground">
                    Mirësevini në Servis Celularesh Muça - {format(new Date(), 'EEEE, d MMMM yyyy', { locale: sq })}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Shitjet Sot"
                    value={`€${stats?.total_sales_today?.toFixed(2) || '0.00'}`}
                    subtitle="Totali i xhiros ditore"
                    icon={Receipt}
                    color="primary"
                />
                <StatCard
                    title="Shitjet Javore"
                    value={`€${stats?.total_sales_week?.toFixed(2) || '0.00'}`}
                    subtitle="Totali javor"
                    icon={TrendingUp}
                    color="accent"
                />
                <StatCard
                    title="Riparime Aktive"
                    value={stats?.active_repairs || 0}
                    subtitle={`${stats?.completed_repairs_month || 0} të përfunduara këtë muaj`}
                    icon={Wrench}
                    color="chart-4"
                />
                <StatCard
                    title="Stok i Ulët"
                    value={stats?.low_stock_items || 0}
                    subtitle="Produkte nën 5 copë"
                    icon={AlertTriangle}
                    color="destructive"
                />
            </div>

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Sales Chart */}
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="text-lg">Shitjet Javore</CardTitle>
                        <CardDescription>Xhiro ditore për 7 ditët e fundit</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={dailySales}>
                                    <defs>
                                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                    <XAxis 
                                        dataKey="date" 
                                        stroke="hsl(var(--muted-foreground))"
                                        fontSize={12}
                                    />
                                    <YAxis 
                                        stroke="hsl(var(--muted-foreground))"
                                        fontSize={12}
                                        tickFormatter={(v) => `€${v}`}
                                    />
                                    <Tooltip 
                                        contentStyle={{
                                            backgroundColor: 'hsl(var(--card))',
                                            border: '1px solid hsl(var(--border))',
                                            borderRadius: '8px'
                                        }}
                                        formatter={(value) => [`€${value.toFixed(2)}`, 'Shitje']}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="total" 
                                        stroke="#3b82f6" 
                                        fillOpacity={1} 
                                        fill="url(#colorTotal)" 
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Category Pie Chart */}
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="text-lg">Shitjet sipas Kategorisë</CardTitle>
                        <CardDescription>Ndarja e xhiros javore</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] flex items-center justify-center">
                            {categoryData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="total"
                                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                            labelLine={false}
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{
                                                backgroundColor: 'hsl(var(--card))',
                                                border: '1px solid hsl(var(--border))',
                                                borderRadius: '8px'
                                            }}
                                            formatter={(value) => [`€${value.toFixed(2)}`, 'Total']}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="text-muted-foreground">Nuk ka të dhëna</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Recent Sales */}
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Receipt className="h-5 w-5" />
                            Shitjet e Fundit
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentSales.length > 0 ? (
                                recentSales.map((sale) => (
                                    <div key={sale.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                        <div className="space-y-1">
                                            <p className="font-medium text-sm">{sale.description}</p>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="secondary" className="text-xs">
                                                    {categoryLabels[sale.category] || sale.category}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">{sale.date}</span>
                                            </div>
                                        </div>
                                        <p className="font-bold text-primary">€{sale.amount.toFixed(2)}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-muted-foreground py-8">Nuk ka shitje të fundit</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Repairs */}
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Wrench className="h-5 w-5" />
                            Riparimet e Fundit
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentRepairs.length > 0 ? (
                                recentRepairs.map((repair) => (
                                    <div key={repair.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                        <div className="space-y-1">
                                            <p className="font-medium text-sm">{repair.device_model}</p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-muted-foreground">{repair.customer_name}</span>
                                            </div>
                                        </div>
                                        <Badge className={statusColors[repair.status]}>
                                            {statusLabels[repair.status] || repair.status}
                                        </Badge>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-muted-foreground py-8">Nuk ka riparime të fundit</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Stats Footer */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="card-hover">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{stats?.completed_repairs_month || 0}</p>
                            <p className="text-sm text-muted-foreground">Riparime të përfunduara këtë muaj</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="card-hover">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <Users className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{stats?.total_customers || 0}</p>
                            <p className="text-sm text-muted-foreground">Klientë të regjistruar</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="card-hover">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <TrendingUp className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">€{stats?.total_sales_month?.toFixed(2) || '0.00'}</p>
                            <p className="text-sm text-muted-foreground">Xhiro mujore</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
