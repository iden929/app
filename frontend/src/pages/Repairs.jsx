import { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '../components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { repairsApi, customersApi } from '../lib/api';
import { Plus, Wrench, Search, Clock, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { sq } from 'date-fns/locale';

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

const statusIcons = {
    ne_pritje: Clock,
    ne_progress: AlertCircle,
    perfunduar: CheckCircle2,
    anuluar: XCircle
};

export default function Repairs() {
    const [repairs, setRepairs] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
    const [selectedRepair, setSelectedRepair] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [formData, setFormData] = useState({
        customer_id: '',
        device_type: '',
        device_model: '',
        problem_description: '',
        estimated_cost: ''
    });
    const [updateData, setUpdateData] = useState({
        status: '',
        final_cost: '',
        notes: ''
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadData();
    }, [statusFilter]);

    const loadData = async () => {
        try {
            const params = {};
            if (statusFilter && statusFilter !== 'all') {
                params.status = statusFilter;
            }
            const [repairsRes, customersRes] = await Promise.all([
                repairsApi.getAll(params),
                customersApi.getAll()
            ]);
            setRepairs(repairsRes.data);
            setCustomers(customersRes.data);
        } catch (error) {
            toast.error('Gabim në ngarkim');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await repairsApi.create({
                ...formData,
                estimated_cost: parseFloat(formData.estimated_cost)
            });
            toast.success('Riparimi u shtua!');
            setIsDialogOpen(false);
            setFormData({
                customer_id: '',
                device_type: '',
                device_model: '',
                problem_description: '',
                estimated_cost: ''
            });
            loadData();
        } catch (error) {
            toast.error('Gabim');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!selectedRepair) return;
        setSubmitting(true);

        try {
            const data = { ...updateData };
            if (data.final_cost) {
                data.final_cost = parseFloat(data.final_cost);
            } else {
                delete data.final_cost;
            }
            if (!data.notes) delete data.notes;

            await repairsApi.update(selectedRepair.id, data);
            toast.success('U përditësua!');
            setIsUpdateDialogOpen(false);
            setSelectedRepair(null);
            loadData();
        } catch (error) {
            toast.error('Gabim');
        } finally {
            setSubmitting(false);
        }
    };

    const openUpdateDialog = (repair) => {
        setSelectedRepair(repair);
        setUpdateData({
            status: repair.status,
            final_cost: repair.final_cost?.toString() || '',
            notes: repair.notes || ''
        });
        setIsUpdateDialogOpen(true);
    };

    const filteredRepairs = repairs.filter(repair =>
        repair.device_model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        repair.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        repair.problem_description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const stats = {
        total: repairs.length,
        pending: repairs.filter(r => r.status === 'ne_pritje').length,
        inProgress: repairs.filter(r => r.status === 'ne_progress').length,
        completed: repairs.filter(r => r.status === 'perfunduar').length
    };

    return (
        <div className="space-y-6" data-testid="repairs-page">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">Riparimet</h1>
                    <p className="text-muted-foreground">Menaxhoni porositë e riparimeve</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="add-repair-button">
                            <Plus className="h-4 w-4" />
                            Shto Riparim
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Shto Riparim të Ri</DialogTitle>
                            <DialogDescription>Plotësoni të dhënat e riparimit</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Klienti</Label>
                                <Select 
                                    value={formData.customer_id}
                                    onValueChange={(value) => setFormData({...formData, customer_id: value})}
                                    required
                                >
                                    <SelectTrigger data-testid="repair-customer">
                                        <SelectValue placeholder="Zgjidhni klientin" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {customers.map(c => (
                                            <SelectItem key={c.id} value={c.id}>
                                                {c.name} - {c.phone}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Lloji i Pajisjes</Label>
                                    <Select 
                                        value={formData.device_type}
                                        onValueChange={(value) => setFormData({...formData, device_type: value})}
                                        required
                                    >
                                        <SelectTrigger data-testid="repair-device-type">
                                            <SelectValue placeholder="Zgjidhni" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="smartphone">Smartphone</SelectItem>
                                            <SelectItem value="tablet">Tablet</SelectItem>
                                            <SelectItem value="laptop">Laptop</SelectItem>
                                            <SelectItem value="smartwatch">Smartwatch</SelectItem>
                                            <SelectItem value="tjeter">Tjetër</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="device_model">Modeli</Label>
                                    <Input
                                        id="device_model"
                                        value={formData.device_model}
                                        onChange={(e) => setFormData({...formData, device_model: e.target.value})}
                                        placeholder="p.sh. iPhone 14 Pro"
                                        required
                                        data-testid="repair-device-model"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="problem">Problemi</Label>
                                <Textarea
                                    id="problem"
                                    value={formData.problem_description}
                                    onChange={(e) => setFormData({...formData, problem_description: e.target.value})}
                                    placeholder="Përshkruani problemin..."
                                    required
                                    data-testid="repair-problem"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="estimated_cost">Çmimi i Vlerësuar (€)</Label>
                                <Input
                                    id="estimated_cost"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.estimated_cost}
                                    onChange={(e) => setFormData({...formData, estimated_cost: e.target.value})}
                                    required
                                    data-testid="repair-cost"
                                />
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Anulo
                                </Button>
                                <Button type="submit" disabled={submitting || customers.length === 0} data-testid="submit-repair">
                                    {submitting ? 'Duke ruajtur...' : 'Ruaj'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Wrench className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{stats.total}</p>
                            <p className="text-sm text-muted-foreground">Totale</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-yellow-500/30">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                            <Clock className="h-5 w-5 text-yellow-500" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{stats.pending}</p>
                            <p className="text-sm text-muted-foreground">Në Pritje</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-blue-500/30">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <AlertCircle className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{stats.inProgress}</p>
                            <p className="text-sm text-muted-foreground">Në Progres</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-green-500/30">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{stats.completed}</p>
                            <p className="text-sm text-muted-foreground">Përfunduar</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Kërko riparime..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9"
                                data-testid="search-repairs"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full md:w-[180px]">
                                <SelectValue placeholder="Statusi" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Të gjitha</SelectItem>
                                <SelectItem value="ne_pritje">Në Pritje</SelectItem>
                                <SelectItem value="ne_progress">Në Progres</SelectItem>
                                <SelectItem value="perfunduar">Përfunduar</SelectItem>
                                <SelectItem value="anuluar">Anuluar</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex items-center justify-center h-48">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : filteredRepairs.length > 0 ? (
                        <Table data-testid="repairs-table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Pajisja</TableHead>
                                    <TableHead>Klienti</TableHead>
                                    <TableHead>Problemi</TableHead>
                                    <TableHead>Statusi</TableHead>
                                    <TableHead className="text-right">Çmimi</TableHead>
                                    <TableHead>Data</TableHead>
                                    <TableHead className="w-[100px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRepairs.map((repair) => {
                                    const StatusIcon = statusIcons[repair.status];
                                    return (
                                        <TableRow key={repair.id}>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{repair.device_model}</p>
                                                    <p className="text-sm text-muted-foreground capitalize">
                                                        {repair.device_type}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>{repair.customer_name}</TableCell>
                                            <TableCell className="max-w-[200px]">
                                                <p className="truncate text-sm">{repair.problem_description}</p>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={statusColors[repair.status]}>
                                                    <StatusIcon className="h-3 w-3 mr-1" />
                                                    {statusLabels[repair.status]}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div>
                                                    <p className="font-semibold">
                                                        €{(repair.final_cost || repair.estimated_cost).toFixed(2)}
                                                    </p>
                                                    {repair.final_cost && repair.final_cost !== repair.estimated_cost && (
                                                        <p className="text-xs text-muted-foreground line-through">
                                                            €{repair.estimated_cost.toFixed(2)}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground text-sm">
                                                {format(new Date(repair.created_at), 'dd/MM/yy')}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => openUpdateDialog(repair)}
                                                    data-testid={`update-repair-${repair.id}`}
                                                >
                                                    Përditëso
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                            <Wrench className="h-12 w-12 mb-4 opacity-50" />
                            <p>Nuk ka riparime</p>
                            {customers.length === 0 ? (
                                <p className="text-sm mt-2">Shtoni një klient së pari</p>
                            ) : (
                                <Button 
                                    variant="link" 
                                    onClick={() => setIsDialogOpen(true)}
                                    className="mt-2"
                                >
                                    Shto riparimin e parë
                                </Button>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Update Dialog */}
            <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Përditëso Riparimin</DialogTitle>
                        <DialogDescription>
                            {selectedRepair?.device_model} - {selectedRepair?.customer_name}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Statusi</Label>
                            <Select 
                                value={updateData.status}
                                onValueChange={(value) => setUpdateData({...updateData, status: value})}
                            >
                                <SelectTrigger data-testid="update-status">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ne_pritje">Në Pritje</SelectItem>
                                    <SelectItem value="ne_progress">Në Progres</SelectItem>
                                    <SelectItem value="perfunduar">Përfunduar</SelectItem>
                                    <SelectItem value="anuluar">Anuluar</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="final_cost">Çmimi Final (€)</Label>
                            <Input
                                id="final_cost"
                                type="number"
                                step="0.01"
                                min="0"
                                value={updateData.final_cost}
                                onChange={(e) => setUpdateData({...updateData, final_cost: e.target.value})}
                                placeholder={selectedRepair?.estimated_cost?.toString()}
                                data-testid="update-final-cost"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="notes">Shënime</Label>
                            <Textarea
                                id="notes"
                                value={updateData.notes}
                                onChange={(e) => setUpdateData({...updateData, notes: e.target.value})}
                                placeholder="Shënime për riparimin..."
                                data-testid="update-notes"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
                                Anulo
                            </Button>
                            <Button type="submit" disabled={submitting} data-testid="submit-update">
                                {submitting ? 'Duke ruajtur...' : 'Ruaj'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
