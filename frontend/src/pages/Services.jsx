import { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Switch } from '../components/ui/switch';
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
import { servicesApi } from '../lib/api';
import { Plus, Trash2, Edit, Settings, Search } from 'lucide-react';
import { toast } from 'sonner';

export default function Services() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingService, setEditingService] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '0',
        warranty_months: '12',
        is_active: true
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadServices();
    }, []);

    const loadServices = async () => {
        try {
            const response = await servicesApi.getAll();
            setServices(response.data);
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
            const data = {
                ...formData,
                price: parseFloat(formData.price) || 0,
                warranty_months: parseInt(formData.warranty_months) || 12
            };

            if (editingService) {
                await servicesApi.update(editingService.id, data);
                toast.success('U përditësua!');
            } else {
                await servicesApi.create(data);
                toast.success('U shtua!');
            }
            
            setIsDialogOpen(false);
            setEditingService(null);
            setFormData({ name: '', description: '', price: '0', warranty_months: '12', is_active: true });
            loadServices();
        } catch (error) {
            toast.error('Gabim');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (service) => {
        setEditingService(service);
        setFormData({
            name: service.name,
            description: service.description || '',
            price: service.price.toString(),
            warranty_months: service.warranty_months.toString(),
            is_active: service.is_active
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('A jeni të sigurt?')) return;
        try {
            await servicesApi.delete(id);
            toast.success('U fshi!');
            loadServices();
        } catch (error) {
            toast.error('Gabim');
        }
    };

    const filteredServices = services.filter(service => 
        service.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6" data-testid="services-page">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">Shërbimet</h1>
                    <p className="text-muted-foreground">Menaxhoni shërbimet dhe çmimet (iCloud Bypass, FRP, etj.)</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) {
                        setEditingService(null);
                        setFormData({ name: '', description: '', price: '0', warranty_months: '12', is_active: true });
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="add-service-button">
                            <Plus className="h-4 w-4" />
                            Shto Shërbim
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>{editingService ? 'Përditëso Shërbimin' : 'Shto Shërbim të Ri'}</DialogTitle>
                            <DialogDescription>Shërbimet si iCloud Bypass, FRP Bypass, etj.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Emri i Shërbimit</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="p.sh. iCloud Bypass iPhone"
                                    required
                                    data-testid="service-name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Përshkrimi (opsionale)</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    placeholder="Detaje për shërbimin..."
                                    data-testid="service-description"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="price">Çmimi (€)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.price}
                                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                                        data-testid="service-price"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="warranty_months">Garanci (muaj)</Label>
                                    <Input
                                        id="warranty_months"
                                        type="number"
                                        min="0"
                                        value={formData.warranty_months}
                                        onChange={(e) => setFormData({...formData, warranty_months: e.target.value})}
                                        data-testid="service-warranty"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="is_active">Aktiv</Label>
                                <Switch
                                    id="is_active"
                                    checked={formData.is_active}
                                    onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
                                    data-testid="service-active"
                                />
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Anulo
                                </Button>
                                <Button type="submit" disabled={submitting} data-testid="submit-service">
                                    {submitting ? 'Duke ruajtur...' : (editingService ? 'Përditëso' : 'Ruaj')}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Settings className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold">{services.length}</p>
                            <p className="text-sm text-muted-foreground">Shërbime të regjistruara</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Search */}
            <Card>
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Kërko shërbime..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                            data-testid="search-services"
                        />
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
                    ) : filteredServices.length > 0 ? (
                        <Table data-testid="services-table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Shërbimi</TableHead>
                                    <TableHead>Përshkrimi</TableHead>
                                    <TableHead className="text-right">Çmimi</TableHead>
                                    <TableHead className="text-center">Garanci</TableHead>
                                    <TableHead className="text-center">Statusi</TableHead>
                                    <TableHead className="w-[100px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredServices.map((service) => (
                                    <TableRow key={service.id}>
                                        <TableCell className="font-medium">{service.name}</TableCell>
                                        <TableCell className="text-muted-foreground max-w-[200px] truncate">
                                            {service.description || '-'}
                                        </TableCell>
                                        <TableCell className="text-right font-semibold">
                                            €{service.price.toFixed(2)}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {service.warranty_months} muaj
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge className={service.is_active ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}>
                                                {service.is_active ? 'Aktiv' : 'Joaktiv'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleEdit(service)}
                                                    data-testid={`edit-service-${service.id}`}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(service.id)}
                                                    className="text-muted-foreground hover:text-destructive"
                                                    data-testid={`delete-service-${service.id}`}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                            <Settings className="h-12 w-12 mb-4 opacity-50" />
                            <p>Nuk ka shërbime</p>
                            <Button 
                                variant="link" 
                                onClick={() => setIsDialogOpen(true)}
                                className="mt-2"
                            >
                                Shto shërbimin e parë
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
