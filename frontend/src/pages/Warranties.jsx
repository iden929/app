import { useState, useEffect, useRef } from 'react';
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
import { warrantiesApi, servicesApi } from '../lib/api';
import { Plus, Trash2, Search, Shield, Printer, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { format, addMonths, isBefore } from 'date-fns';
import { sq } from 'date-fns/locale';

const serviceTypeLabels = {
    icloud_bypass: 'iCloud Bypass',
    frp_bypass: 'FRP Bypass',
    network_unlock: 'Network Unlock',
    software_repair: 'Riparim Software',
    other: 'Tjetër'
};

export default function Warranties() {
    const [warranties, setWarranties] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false);
    const [selectedWarranty, setSelectedWarranty] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const printRef = useRef(null);
    const [formData, setFormData] = useState({
        customer_name: '',
        customer_phone: '',
        device_type: '',
        device_model: '',
        imei: '',
        service_type: '',
        price: '0',
        warranty_months: '12',
        notes: ''
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [warrantiesRes, servicesRes] = await Promise.all([
                warrantiesApi.getAll(),
                servicesApi.getAll({ active_only: true })
            ]);
            setWarranties(warrantiesRes.data);
            setServices(servicesRes.data);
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

            const response = await warrantiesApi.create(data);
            toast.success('Garancia u krijua!');
            setIsDialogOpen(false);
            setFormData({
                customer_name: '',
                customer_phone: '',
                device_type: '',
                device_model: '',
                imei: '',
                service_type: '',
                price: '0',
                warranty_months: '12',
                notes: ''
            });
            loadData();
            
            // Open print dialog
            setSelectedWarranty(response.data);
            setIsPrintDialogOpen(true);
        } catch (error) {
            toast.error('Gabim');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('A jeni të sigurt?')) return;
        try {
            await warrantiesApi.delete(id);
            toast.success('U fshi!');
            loadData();
        } catch (error) {
            toast.error('Gabim');
        }
    };

    const handlePrint = (warranty) => {
        setSelectedWarranty(warranty);
        setIsPrintDialogOpen(true);
    };

    const printWarranty = () => {
        const printContent = printRef.current;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Certifikatë Garancie - ${selectedWarranty?.warranty_number}</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { 
                        font-family: 'Segoe UI', Arial, sans-serif; 
                        padding: 40px;
                        background: white;
                        color: #1a1a1a;
                    }
                    .certificate {
                        max-width: 600px;
                        margin: 0 auto;
                        border: 3px solid #1e40af;
                        border-radius: 12px;
                        padding: 40px;
                        position: relative;
                    }
                    .header {
                        text-align: center;
                        margin-bottom: 30px;
                        padding-bottom: 20px;
                        border-bottom: 2px solid #e5e7eb;
                    }
                    .logo {
                        font-size: 28px;
                        font-weight: bold;
                        color: #1e40af;
                        margin-bottom: 5px;
                    }
                    .subtitle {
                        color: #6b7280;
                        font-size: 14px;
                    }
                    .title {
                        font-size: 24px;
                        font-weight: bold;
                        color: #1e40af;
                        margin: 20px 0;
                        text-align: center;
                    }
                    .warranty-number {
                        text-align: center;
                        font-family: monospace;
                        font-size: 16px;
                        color: #374151;
                        margin-bottom: 30px;
                        padding: 10px;
                        background: #f3f4f6;
                        border-radius: 6px;
                    }
                    .info-grid {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 20px;
                        margin-bottom: 30px;
                    }
                    .info-item {
                        padding: 15px;
                        background: #f9fafb;
                        border-radius: 8px;
                    }
                    .info-label {
                        font-size: 12px;
                        color: #6b7280;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        margin-bottom: 5px;
                    }
                    .info-value {
                        font-size: 16px;
                        font-weight: 600;
                        color: #1a1a1a;
                    }
                    .full-width { grid-column: span 2; }
                    .dates {
                        display: flex;
                        justify-content: space-between;
                        padding: 20px;
                        background: #1e40af;
                        color: white;
                        border-radius: 8px;
                        margin-bottom: 30px;
                    }
                    .date-item { text-align: center; }
                    .date-label { font-size: 12px; opacity: 0.8; }
                    .date-value { font-size: 18px; font-weight: bold; }
                    .footer {
                        text-align: center;
                        padding-top: 20px;
                        border-top: 2px solid #e5e7eb;
                        color: #6b7280;
                        font-size: 12px;
                    }
                    .stamp {
                        position: absolute;
                        bottom: 60px;
                        right: 40px;
                        width: 80px;
                        height: 80px;
                        border: 3px solid #1e40af;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-weight: bold;
                        color: #1e40af;
                        font-size: 12px;
                        text-align: center;
                        transform: rotate(-15deg);
                    }
                    @media print {
                        body { padding: 20px; }
                        .certificate { border-width: 2px; }
                    }
                </style>
            </head>
            <body>
                ${printContent.innerHTML}
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    const isExpired = (endDate) => {
        return isBefore(new Date(endDate), new Date());
    };

    const filteredWarranties = warranties.filter(warranty =>
        warranty.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        warranty.customer_phone.includes(searchTerm) ||
        warranty.warranty_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        warranty.device_model.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const activeWarranties = warranties.filter(w => !isExpired(w.end_date)).length;

    return (
        <div className="space-y-6" data-testid="warranties-page">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">Garancitë</h1>
                    <p className="text-muted-foreground">Certifikata garancie për iCloud Bypass, FRP, etj.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="add-warranty-button">
                            <Plus className="h-4 w-4" />
                            Krijo Garanci
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Krijo Certifikatë Garancie</DialogTitle>
                            <DialogDescription>Krijoni garanci për shërbime si iCloud Bypass ose FRP</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="customer_name">Emri i Klientit</Label>
                                    <Input
                                        id="customer_name"
                                        value={formData.customer_name}
                                        onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                                        placeholder="Emri i plotë"
                                        required
                                        data-testid="warranty-customer-name"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="customer_phone">Telefoni</Label>
                                    <Input
                                        id="customer_phone"
                                        value={formData.customer_phone}
                                        onChange={(e) => setFormData({...formData, customer_phone: e.target.value})}
                                        placeholder="+355 69 xxx xxxx"
                                        required
                                        data-testid="warranty-customer-phone"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Lloji i Pajisjes</Label>
                                    <Select 
                                        value={formData.device_type}
                                        onValueChange={(value) => setFormData({...formData, device_type: value})}
                                        required
                                    >
                                        <SelectTrigger data-testid="warranty-device-type">
                                            <SelectValue placeholder="Zgjidhni" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="iphone">iPhone</SelectItem>
                                            <SelectItem value="ipad">iPad</SelectItem>
                                            <SelectItem value="samsung">Samsung</SelectItem>
                                            <SelectItem value="xiaomi">Xiaomi</SelectItem>
                                            <SelectItem value="huawei">Huawei</SelectItem>
                                            <SelectItem value="android">Android Tjetër</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="device_model">Modeli</Label>
                                    <Input
                                        id="device_model"
                                        value={formData.device_model}
                                        onChange={(e) => setFormData({...formData, device_model: e.target.value})}
                                        placeholder="p.sh. iPhone 14 Pro Max"
                                        required
                                        data-testid="warranty-device-model"
                                    />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <Label htmlFor="imei">IMEI (opsionale)</Label>
                                    <Input
                                        id="imei"
                                        value={formData.imei}
                                        onChange={(e) => setFormData({...formData, imei: e.target.value})}
                                        placeholder="IMEI i pajisjes"
                                        data-testid="warranty-imei"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Lloji i Shërbimit</Label>
                                    <Select 
                                        value={formData.service_type}
                                        onValueChange={(value) => setFormData({...formData, service_type: value})}
                                        required
                                    >
                                        <SelectTrigger data-testid="warranty-service-type">
                                            <SelectValue placeholder="Zgjidhni" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="icloud_bypass">iCloud Bypass</SelectItem>
                                            <SelectItem value="frp_bypass">FRP Bypass</SelectItem>
                                            <SelectItem value="network_unlock">Network Unlock</SelectItem>
                                            <SelectItem value="software_repair">Riparim Software</SelectItem>
                                            <SelectItem value="other">Tjetër</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="warranty_months">Garanci (muaj)</Label>
                                    <Input
                                        id="warranty_months"
                                        type="number"
                                        min="1"
                                        value={formData.warranty_months}
                                        onChange={(e) => setFormData({...formData, warranty_months: e.target.value})}
                                        data-testid="warranty-months"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="price">Çmimi (€)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.price}
                                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                                        data-testid="warranty-price"
                                    />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <Label htmlFor="notes">Shënime (opsionale)</Label>
                                    <Textarea
                                        id="notes"
                                        value={formData.notes}
                                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                        placeholder="Detaje shtesë..."
                                        data-testid="warranty-notes"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Anulo
                                </Button>
                                <Button type="submit" disabled={submitting} data-testid="submit-warranty">
                                    {submitting ? 'Duke krijuar...' : 'Krijo & Printo'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                <Shield className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold">{warranties.length}</p>
                                <p className="text-sm text-muted-foreground">Garanci totale</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-green-500/5 border-green-500/20">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                                <Shield className="h-6 w-6 text-green-500" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold">{activeWarranties}</p>
                                <p className="text-sm text-muted-foreground">Garanci aktive</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Kërko sipas emrit, telefonit, numrit të garancisë..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                            data-testid="search-warranties"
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
                    ) : filteredWarranties.length > 0 ? (
                        <Table data-testid="warranties-table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nr. Garancisë</TableHead>
                                    <TableHead>Klienti</TableHead>
                                    <TableHead>Pajisja</TableHead>
                                    <TableHead>Shërbimi</TableHead>
                                    <TableHead className="text-center">Statusi</TableHead>
                                    <TableHead>Skadon</TableHead>
                                    <TableHead className="w-[100px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredWarranties.map((warranty) => {
                                    const expired = isExpired(warranty.end_date);
                                    return (
                                        <TableRow key={warranty.id}>
                                            <TableCell className="font-mono text-sm">
                                                {warranty.warranty_number}
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{warranty.customer_name}</p>
                                                    <p className="text-sm text-muted-foreground">{warranty.customer_phone}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{warranty.device_model}</p>
                                                    <p className="text-sm text-muted-foreground capitalize">{warranty.device_type}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="secondary">
                                                    {serviceTypeLabels[warranty.service_type] || warranty.service_type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge className={expired ? 'bg-red-500/20 text-red-500' : 'bg-green-500/20 text-green-500'}>
                                                    {expired ? 'Skaduar' : 'Aktiv'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {format(new Date(warranty.end_date), 'dd/MM/yyyy')}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handlePrint(warranty)}
                                                        data-testid={`print-warranty-${warranty.id}`}
                                                    >
                                                        <Printer className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(warranty.id)}
                                                        className="text-muted-foreground hover:text-destructive"
                                                        data-testid={`delete-warranty-${warranty.id}`}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                            <Shield className="h-12 w-12 mb-4 opacity-50" />
                            <p>Nuk ka garanci</p>
                            <Button 
                                variant="link" 
                                onClick={() => setIsDialogOpen(true)}
                                className="mt-2"
                            >
                                Krijo garancinë e parë
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Print Dialog */}
            <Dialog open={isPrintDialogOpen} onOpenChange={setIsPrintDialogOpen}>
                <DialogContent className="sm:max-w-[700px]">
                    <DialogHeader>
                        <DialogTitle>Certifikatë Garancie</DialogTitle>
                        <DialogDescription>Rishikoni dhe printoni certifikatën</DialogDescription>
                    </DialogHeader>
                    
                    <div ref={printRef} className="bg-white text-black p-6 rounded-lg">
                        <div className="certificate">
                            <div className="header">
                                <div className="logo">Servis Muça</div>
                                <div className="subtitle">Celularë & Aksesore</div>
                            </div>
                            
                            <div className="title">CERTIFIKATË GARANCIE</div>
                            
                            <div className="warranty-number">
                                Nr: {selectedWarranty?.warranty_number}
                            </div>
                            
                            <div className="info-grid">
                                <div className="info-item">
                                    <div className="info-label">Klienti</div>
                                    <div className="info-value">{selectedWarranty?.customer_name}</div>
                                </div>
                                <div className="info-item">
                                    <div className="info-label">Telefoni</div>
                                    <div className="info-value">{selectedWarranty?.customer_phone}</div>
                                </div>
                                <div className="info-item">
                                    <div className="info-label">Pajisja</div>
                                    <div className="info-value">{selectedWarranty?.device_model}</div>
                                </div>
                                <div className="info-item">
                                    <div className="info-label">Shërbimi</div>
                                    <div className="info-value">
                                        {serviceTypeLabels[selectedWarranty?.service_type] || selectedWarranty?.service_type}
                                    </div>
                                </div>
                                {selectedWarranty?.imei && (
                                    <div className="info-item full-width">
                                        <div className="info-label">IMEI</div>
                                        <div className="info-value">{selectedWarranty?.imei}</div>
                                    </div>
                                )}
                                <div className="info-item">
                                    <div className="info-label">Çmimi</div>
                                    <div className="info-value">€{selectedWarranty?.price?.toFixed(2)}</div>
                                </div>
                                <div className="info-item">
                                    <div className="info-label">Kohëzgjatja</div>
                                    <div className="info-value">{selectedWarranty?.warranty_months} muaj</div>
                                </div>
                            </div>
                            
                            <div className="dates">
                                <div className="date-item">
                                    <div className="date-label">Data e Fillimit</div>
                                    <div className="date-value">
                                        {selectedWarranty && format(new Date(selectedWarranty.start_date), 'dd/MM/yyyy')}
                                    </div>
                                </div>
                                <div className="date-item">
                                    <div className="date-label">Data e Skadimit</div>
                                    <div className="date-value">
                                        {selectedWarranty && format(new Date(selectedWarranty.end_date), 'dd/MM/yyyy')}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="footer">
                                <p>Kjo certifikatë konfirmon garancinë për shërbimin e kryer.</p>
                                <p>Ruajeni këtë dokument për referencë të ardhshme.</p>
                            </div>
                            
                            <div className="stamp">GARANCI<br/>1 VIT</div>
                        </div>
                    </div>
                    
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsPrintDialogOpen(false)}>
                            Mbyll
                        </Button>
                        <Button onClick={printWarranty} className="gap-2">
                            <Printer className="h-4 w-4" />
                            Printo
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
