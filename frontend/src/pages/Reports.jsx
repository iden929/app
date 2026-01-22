import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '../components/ui/select';
import { statsApi } from '../lib/api';
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import { TrendingUp, Calendar, Receipt, Package } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { sq } from 'date-fns/locale';

const COLORS = ['#3b82f6', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

const categoryLabels = {
    riparim: 'Riparime',
    aksesor: 'Aksesore',
    pajisje_re: 'Pajisje të Reja'
};

export default function Reports() {
    const [period, setPeriod] = useState('week');
    const [stats, setStats] = useState(null);
    const [dailySales, setDailySales] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [period]);

    const loadData = async () => {
        setLoading(true);
        try {
            const days = period === 'today' ? 1 : period === 'week' ? 7 : 30;
            
            const [statsRes, dailyRes, categoryRes] = await Promise.all([
                statsApi.getDashboard(),
                statsApi.getDailySales(days),
                statsApi.getSalesByCategory(period)
            ]);

            setStats(statsRes.data);
            setDailySales(dailyRes.data.map(d => ({
                ...d,
                date: format(new Date(d.date), 'dd/MM', { locale: sq }),
                fullDate: d.date
            })));
            setCategoryData(categoryRes.data.map(c => ({
                ...c,
                name: categoryLabels[c.category] || c.category
            })));
        } catch (error) {
            console.error('Error loading reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const totalSales = dailySales.reduce((sum, d) => sum + d.total, 0);
    const avgDailySales = dailySales.length > 0 ? totalSales / dailySales.length : 0;
    const totalTransactions = dailySales.reduce((sum, d) => sum + d.count, 0);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6" data-testid="reports-page">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">Raportet</h1>
                    <p className="text-muted-foreground">Analiza e shitjeve dhe statistikave</p>
                </div>
                <Select value={period} onValueChange={setPeriod}>
                    <SelectTrigger className="w-[180px]" data-testid="period-selector">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="today">Sot</SelectItem>
                        <SelectItem value="week">Kjo Javë</SelectItem>
                        <SelectItem value="month">Ky Muaj</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                <Receipt className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Shitje Totale</p>
                                <p className="text-2xl font-bold">€{totalSales.toFixed(2)}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                                <TrendingUp className="h-6 w-6 text-accent" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Mesatarja Ditore</p>
                                <p className="text-2xl font-bold">€{avgDailySales.toFixed(2)}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                                <Package className="h-6 w-6 text-green-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Transaksione</p>
                                <p className="text-2xl font-bold">{totalTransactions}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                                <Calendar className="h-6 w-6 text-yellow-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Riparime Aktive</p>
                                <p className="text-2xl font-bold">{stats?.active_repairs || 0}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Daily Sales Line Chart */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Trendi i Shitjeve</CardTitle>
                        <CardDescription>Shitjet ditore gjatë periudhës së zgjedhur</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[350px]">
                            {dailySales.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={dailySales}>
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
                                            formatter={(value, name) => [
                                                `€${value.toFixed(2)}`,
                                                name === 'total' ? 'Shitje' : 'Transaksione'
                                            ]}
                                        />
                                        <Legend />
                                        <Line 
                                            type="monotone" 
                                            dataKey="total" 
                                            stroke="#3b82f6" 
                                            strokeWidth={3}
                                            dot={{ fill: '#3b82f6', strokeWidth: 2 }}
                                            name="Shitje (€)"
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="count" 
                                            stroke="#10b981" 
                                            strokeWidth={2}
                                            dot={{ fill: '#10b981', strokeWidth: 2 }}
                                            name="Transaksione"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex items-center justify-center h-full text-muted-foreground">
                                    Nuk ka të dhëna për këtë periudhë
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Category Bar Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Shitjet sipas Kategorisë</CardTitle>
                        <CardDescription>Krahasimi i kategorive</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            {categoryData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={categoryData} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                        <XAxis 
                                            type="number"
                                            stroke="hsl(var(--muted-foreground))"
                                            fontSize={12}
                                            tickFormatter={(v) => `€${v}`}
                                        />
                                        <YAxis 
                                            type="category"
                                            dataKey="name"
                                            stroke="hsl(var(--muted-foreground))"
                                            fontSize={12}
                                            width={100}
                                        />
                                        <Tooltip 
                                            contentStyle={{
                                                backgroundColor: 'hsl(var(--card))',
                                                border: '1px solid hsl(var(--border))',
                                                borderRadius: '8px'
                                            }}
                                            formatter={(value) => [`€${value.toFixed(2)}`, 'Total']}
                                        />
                                        <Bar 
                                            dataKey="total" 
                                            fill="#3b82f6"
                                            radius={[0, 4, 4, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex items-center justify-center h-full text-muted-foreground">
                                    Nuk ka të dhëna
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Category Pie Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Ndarja e Kategorive</CardTitle>
                        <CardDescription>Përqindja e secilës kategori</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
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
                                            label={({ name, percent }) => 
                                                `${name} (${(percent * 100).toFixed(0)}%)`
                                            }
                                            labelLine={false}
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell 
                                                    key={`cell-${index}`} 
                                                    fill={COLORS[index % COLORS.length]} 
                                                />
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
                                <div className="flex items-center justify-center h-full text-muted-foreground">
                                    Nuk ka të dhëna
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Stats Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Përmbledhje e Përgjithshme</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div className="p-4 rounded-lg bg-muted/50">
                            <p className="text-sm text-muted-foreground">Shitjet Sot</p>
                            <p className="text-xl font-bold">€{stats?.total_sales_today?.toFixed(2) || '0.00'}</p>
                        </div>
                        <div className="p-4 rounded-lg bg-muted/50">
                            <p className="text-sm text-muted-foreground">Shitjet Javore</p>
                            <p className="text-xl font-bold">€{stats?.total_sales_week?.toFixed(2) || '0.00'}</p>
                        </div>
                        <div className="p-4 rounded-lg bg-muted/50">
                            <p className="text-sm text-muted-foreground">Shitjet Mujore</p>
                            <p className="text-xl font-bold">€{stats?.total_sales_month?.toFixed(2) || '0.00'}</p>
                        </div>
                        <div className="p-4 rounded-lg bg-muted/50">
                            <p className="text-sm text-muted-foreground">Klientë Total</p>
                            <p className="text-xl font-bold">{stats?.total_customers || 0}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
