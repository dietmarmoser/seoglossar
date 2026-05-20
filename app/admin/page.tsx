
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, UserPlus, Trash2, Share2, ArrowLeft, Edit, BookOpen, Plus } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

interface User {
  id: number;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
  canAddTerms: boolean;
  canCreateGlossaries: boolean;
  createdAt: string;
  _count?: {
    glossaries: number;
    sharedGlossaries: number;
  };
}

interface Glossary {
  id: number;
  name: string;
  description: string | null;
  systemPrompt?: string;
  user: {
    id: number;
    email: string;
    name: string | null;
  };
  _count?: {
    terms: number;
    shares: number;
  };
}

interface GlossaryShare {
  id: number;
  glossaryId: number;
  userId: number;
  createdAt: string;
  glossary: {
    id: number;
    name: string;
    user: {
      id: number;
      email: string;
      name: string | null;
    };
  };
  user: {
    id: number;
    email: string;
    name: string | null;
  };
}

interface Term {
  id: number;
  term: string;
  definition: string;
  price: string | null;
  websiteUrl: string | null;
  glossaryId: number;
  createdAt: string;
  updatedAt: string;
  glossary: {
    id: number;
    name: string;
    icon: string | null;
    user: {
      id: number;
      email: string;
      name: string | null;
    };
  };
}

interface Testimonial {
  id: number;
  author: string;
  message: string;
  approved: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [glossaries, setGlossaries] = useState<Glossary[]>([]);
  const [shares, setShares] = useState<GlossaryShare[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isEditGlossaryOpen, setIsEditGlossaryOpen] = useState(false);
  const [isShareGlossaryOpen, setIsShareGlossaryOpen] = useState(false);
  const [isCreateTermOpen, setIsCreateTermOpen] = useState(false);
  const [isEditTermOpen, setIsEditTermOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    name: '',
    role: 'USER' as 'USER' | 'ADMIN',
    canAddTerms: true,
    canCreateGlossaries: true,
  });
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editGlossary, setEditGlossary] = useState<Glossary | null>(null);
  const [shareData, setShareData] = useState({
    glossaryId: '',
    userId: '',
  });
  const [newTerm, setNewTerm] = useState({
    term: '',
    definition: '',
    price: '',
    websiteUrl: '',
    glossaryId: '',
  });
  const [editTerm, setEditTerm] = useState<Term | null>(null);

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

  const checkAuthAndLoadData = async () => {
    try {
      // Check authentication
      const authRes = await fetch('/api/auth/me');
      if (!authRes.ok) {
        router.push('/auth/login');
        return;
      }

      const authData = await authRes.json();
      if (authData.role !== 'ADMIN') {
        toast.error('Keine Berechtigung');
        router.push('/');
        return;
      }

      // Load all data
      await Promise.all([loadUsers(), loadGlossaries(), loadShares(), loadTerms(), loadTestimonials()]);
    } catch (error) {
      console.error('Error checking auth:', error);
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadGlossaries = async () => {
    try {
      const res = await fetch('/api/admin/all-glossaries');
      if (res.ok) {
        const data = await res.json();
        setGlossaries(data);
      }
    } catch (error) {
      console.error('Error loading glossaries:', error);
    }
  };

  const loadShares = async () => {
    try {
      const res = await fetch('/api/admin/glossary-shares');
      if (res.ok) {
        const data = await res.json();
        setShares(data);
      }
    } catch (error) {
      console.error('Error loading shares:', error);
    }
  };

  const loadTerms = async () => {
    try {
      const res = await fetch('/api/admin/all-terms');
      if (res.ok) {
        const data = await res.json();
        setTerms(data);
      }
    } catch (error) {
      console.error('Error loading terms:', error);
    }
  };

  const loadTestimonials = async () => {
    try {
      const res = await fetch('/api/admin/testimonials');
      if (res.ok) {
        const data = await res.json();
        setTestimonials(data);
      }
    } catch (error) {
      console.error('Error loading testimonials:', error);
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.email || !newUser.password) {
      toast.error('E-Mail und Passwort sind erforderlich');
      return;
    }

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });

      if (res.ok) {
        toast.success('Benutzer erfolgreich erstellt');
        setIsCreateUserOpen(false);
        setNewUser({ email: '', password: '', name: '', role: 'USER', canAddTerms: true, canCreateGlossaries: true });
        await loadUsers();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Erstellen des Benutzers');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error('Fehler beim Erstellen des Benutzers');
    }
  };

  const handleEditUser = async () => {
    if (!editUser) return;

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: editUser.id,
          email: editUser.email,
          name: editUser.name,
          role: editUser.role,
          canAddTerms: editUser.canAddTerms,
          canCreateGlossaries: editUser.canCreateGlossaries,
        }),
      });

      if (res.ok) {
        toast.success('Benutzer erfolgreich aktualisiert');
        setIsEditUserOpen(false);
        setEditUser(null);
        await loadUsers();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Aktualisieren des Benutzers');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Fehler beim Aktualisieren des Benutzers');
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm('Möchten Sie diesen Benutzer wirklich löschen?')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users?userId=${userId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('Benutzer erfolgreich gelöscht');
        await loadUsers();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Löschen des Benutzers');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Fehler beim Löschen des Benutzers');
    }
  };

  const handleEditGlossary = async () => {
    if (!editGlossary) return;

    try {
      const res = await fetch('/api/glossaries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editGlossary.id,
          name: editGlossary.name,
          description: editGlossary.description,
          systemPrompt: editGlossary.systemPrompt,
        }),
      });

      if (res.ok) {
        toast.success('Glossar erfolgreich aktualisiert');
        setIsEditGlossaryOpen(false);
        setEditGlossary(null);
        await loadGlossaries();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Aktualisieren des Glossars');
      }
    } catch (error) {
      console.error('Error updating glossary:', error);
      toast.error('Fehler beim Aktualisieren des Glossars');
    }
  };

  const handleDeleteGlossary = async (glossaryId: number) => {
    if (!confirm('Möchten Sie dieses Glossar wirklich löschen? Alle zugehörigen Begriffe werden ebenfalls gelöscht.')) {
      return;
    }

    try {
      const res = await fetch(`/api/glossaries?id=${glossaryId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('Glossar erfolgreich gelöscht');
        await loadGlossaries();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Löschen des Glossars');
      }
    } catch (error) {
      console.error('Error deleting glossary:', error);
      toast.error('Fehler beim Löschen des Glossars');
    }
  };

  const handleShareGlossary = async () => {
    if (!shareData.glossaryId || !shareData.userId) {
      toast.error('Bitte wählen Sie ein Glossar und einen Benutzer aus');
      return;
    }

    try {
      const res = await fetch('/api/admin/glossary-shares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          glossaryId: parseInt(shareData.glossaryId),
          userId: parseInt(shareData.userId),
        }),
      });

      if (res.ok) {
        toast.success('Glossar erfolgreich zugewiesen');
        setIsShareGlossaryOpen(false);
        setShareData({ glossaryId: '', userId: '' });
        await loadShares();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Zuweisen des Glossars');
      }
    } catch (error) {
      console.error('Error sharing glossary:', error);
      toast.error('Fehler beim Zuweisen des Glossars');
    }
  };

  const handleRemoveShare = async (shareId: number) => {
    if (!confirm('Möchten Sie diese Freigabe wirklich entfernen?')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/glossary-shares?shareId=${shareId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('Freigabe erfolgreich entfernt');
        await loadShares();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Entfernen der Freigabe');
      }
    } catch (error) {
      console.error('Error removing share:', error);
      toast.error('Fehler beim Entfernen der Freigabe');
    }
  };

  const handleCreateTerm = async () => {
    if (!newTerm.term || !newTerm.definition || !newTerm.glossaryId) {
      toast.error('Begriff, Definition und Glossar sind erforderlich');
      return;
    }

    try {
      const res = await fetch('/api/terms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          term: newTerm.term,
          definition: newTerm.definition,
          price: newTerm.price || null,
          websiteUrl: newTerm.websiteUrl || null,
          glossaryId: parseInt(newTerm.glossaryId),
        }),
      });

      if (res.ok) {
        toast.success('Begriff erfolgreich erstellt');
        setIsCreateTermOpen(false);
        setNewTerm({ term: '', definition: '', price: '', websiteUrl: '', glossaryId: '' });
        await loadTerms();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Erstellen des Begriffs');
      }
    } catch (error) {
      console.error('Error creating term:', error);
      toast.error('Fehler beim Erstellen des Begriffs');
    }
  };

  const handleEditTerm = async () => {
    if (!editTerm) return;

    try {
      const res = await fetch('/api/terms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editTerm.id,
          term: editTerm.term,
          definition: editTerm.definition,
          price: editTerm.price || null,
          websiteUrl: editTerm.websiteUrl || null,
        }),
      });

      if (res.ok) {
        toast.success('Begriff erfolgreich aktualisiert');
        setIsEditTermOpen(false);
        setEditTerm(null);
        await loadTerms();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Aktualisieren des Begriffs');
      }
    } catch (error) {
      console.error('Error updating term:', error);
      toast.error('Fehler beim Aktualisieren des Begriffs');
    }
  };

  const handleDeleteTerm = async (termId: number) => {
    if (!confirm('Möchten Sie diesen Begriff wirklich löschen?')) {
      return;
    }

    try {
      const res = await fetch(`/api/terms?id=${termId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('Begriff erfolgreich gelöscht');
        await loadTerms();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Löschen des Begriffs');
      }
    } catch (error) {
      console.error('Error deleting term:', error);
      toast.error('Fehler beim Löschen des Begriffs');
    }
  };

  const handleApproveTestimonial = async (testimonialId: number, approved: boolean) => {
    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: testimonialId, approved }),
      });

      if (res.ok) {
        toast.success(approved ? 'Testimonial freigegeben' : 'Testimonial abgelehnt');
        await loadTestimonials();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Aktualisieren des Testimonials');
      }
    } catch (error) {
      console.error('Error updating testimonial:', error);
      toast.error('Fehler beim Aktualisieren des Testimonials');
    }
  };

  const handleDeleteTestimonial = async (testimonialId: number) => {
    if (!confirm('Möchten Sie dieses Testimonial wirklich löschen?')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/testimonials?id=${testimonialId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('Testimonial erfolgreich gelöscht');
        await loadTestimonials();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Fehler beim Löschen des Testimonials');
      }
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      toast.error('Fehler beim Löschen des Testimonials');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Verwalten Sie Benutzer und Glossar-Freigaben
            </p>
          </div>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Zurück zur Startseite
            </Button>
          </Link>
        </div>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">Benutzerverwaltung</TabsTrigger>
          <TabsTrigger value="glossaries">Glossar-Verwaltung</TabsTrigger>
          <TabsTrigger value="terms">Begriffe-Verwaltung</TabsTrigger>
          <TabsTrigger value="shares">Glossar-Freigaben</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Benutzer</CardTitle>
                  <CardDescription>
                    Alle registrierten Benutzer des Systems
                  </CardDescription>
                </div>
                <Dialog open={isCreateUserOpen} onOpenChange={setIsCreateUserOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Neuer Benutzer
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Neuen Benutzer erstellen</DialogTitle>
                      <DialogDescription>
                        Erstellen Sie einen neuen Benutzer-Account
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="email">E-Mail*</Label>
                        <Input
                          id="email"
                          type="email"
                          value={newUser.email}
                          onChange={(e) =>
                            setNewUser({ ...newUser, email: e.target.value })
                          }
                          placeholder="benutzer@example.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="password">Passwort*</Label>
                        <Input
                          id="password"
                          type="password"
                          value={newUser.password}
                          onChange={(e) =>
                            setNewUser({ ...newUser, password: e.target.value })
                          }
                          placeholder="••••••••"
                        />
                      </div>
                      <div>
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          value={newUser.name}
                          onChange={(e) =>
                            setNewUser({ ...newUser, name: e.target.value })
                          }
                          placeholder="Max Mustermann"
                        />
                      </div>
                      <div>
                        <Label htmlFor="role">Rolle</Label>
                        <Select
                          value={newUser.role}
                          onValueChange={(value: 'USER' | 'ADMIN') =>
                            setNewUser({ ...newUser, role: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="USER">Benutzer</SelectItem>
                            <SelectItem value="ADMIN">Administrator</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-3 pt-2">
                        <Label>Berechtigungen</Label>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="canAddTerms"
                            checked={newUser.canAddTerms}
                            onCheckedChange={(checked) =>
                              setNewUser({ ...newUser, canAddTerms: checked as boolean })
                            }
                          />
                          <Label
                            htmlFor="canAddTerms"
                            className="text-sm font-normal cursor-pointer"
                          >
                            Darf neue Begriffe hinzufügen
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="canCreateGlossaries"
                            checked={newUser.canCreateGlossaries}
                            onCheckedChange={(checked) =>
                              setNewUser({ ...newUser, canCreateGlossaries: checked as boolean })
                            }
                          />
                          <Label
                            htmlFor="canCreateGlossaries"
                            className="text-sm font-normal cursor-pointer"
                          >
                            Darf neue Glossare anlegen
                          </Label>
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreateUserOpen(false)}>
                        Abbrechen
                      </Button>
                      <Button onClick={handleCreateUser}>Erstellen</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>E-Mail</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Rolle</TableHead>
                    <TableHead>Begriffe</TableHead>
                    <TableHead>Glossare</TableHead>
                    <TableHead>Eigene</TableHead>
                    <TableHead>Geteilt</TableHead>
                    <TableHead>Erstellt</TableHead>
                    <TableHead className="text-right">Aktionen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>{user.name || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.canAddTerms ? 'outline' : 'secondary'}>
                          {user.canAddTerms ? '✓' : '✗'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.canCreateGlossaries ? 'outline' : 'secondary'}>
                          {user.canCreateGlossaries ? '✓' : '✗'}
                        </Badge>
                      </TableCell>
                      <TableCell>{user._count?.glossaries || 0}</TableCell>
                      <TableCell>{user._count?.sharedGlossaries || 0}</TableCell>
                      <TableCell>
                        {new Date(user.createdAt).toLocaleDateString('de-DE')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditUser(user);
                              setIsEditUserOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Edit User Dialog */}
          <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Benutzer bearbeiten</DialogTitle>
                <DialogDescription>
                  Bearbeiten Sie die Benutzerdaten
                </DialogDescription>
              </DialogHeader>
              {editUser && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-email">E-Mail*</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={editUser.email}
                      onChange={(e) =>
                        setEditUser({ ...editUser, email: e.target.value })
                      }
                      placeholder="benutzer@example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-name">Name</Label>
                    <Input
                      id="edit-name"
                      value={editUser.name || ''}
                      onChange={(e) =>
                        setEditUser({ ...editUser, name: e.target.value })
                      }
                      placeholder="Max Mustermann"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-role">Rolle</Label>
                    <Select
                      value={editUser.role}
                      onValueChange={(value: 'USER' | 'ADMIN') =>
                        setEditUser({ ...editUser, role: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USER">Benutzer</SelectItem>
                        <SelectItem value="ADMIN">Administrator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-3 pt-2">
                    <Label>Berechtigungen</Label>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="edit-canAddTerms"
                        checked={editUser.canAddTerms}
                        onCheckedChange={(checked) =>
                          setEditUser({ ...editUser, canAddTerms: checked as boolean })
                        }
                      />
                      <Label
                        htmlFor="edit-canAddTerms"
                        className="text-sm font-normal cursor-pointer"
                      >
                        Darf neue Begriffe hinzufügen
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="edit-canCreateGlossaries"
                        checked={editUser.canCreateGlossaries}
                        onCheckedChange={(checked) =>
                          setEditUser({ ...editUser, canCreateGlossaries: checked as boolean })
                        }
                      />
                      <Label
                        htmlFor="edit-canCreateGlossaries"
                        className="text-sm font-normal cursor-pointer"
                      >
                        Darf neue Glossare anlegen
                      </Label>
                    </div>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditUserOpen(false)}>
                  Abbrechen
                </Button>
                <Button onClick={handleEditUser}>Speichern</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="glossaries">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Glossare</CardTitle>
                  <CardDescription>
                    Alle Glossare im System
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Beschreibung</TableHead>
                    <TableHead>Besitzer</TableHead>
                    <TableHead>Begriffe</TableHead>
                    <TableHead>Geteilt</TableHead>
                    <TableHead className="text-right">Aktionen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {glossaries.map((glossary) => (
                    <TableRow key={glossary.id}>
                      <TableCell className="font-medium">
                        {glossary.name}
                      </TableCell>
                      <TableCell>
                        {glossary.description || '-'}
                      </TableCell>
                      <TableCell>
                        {glossary.user.email}
                        {glossary.user.name && ` (${glossary.user.name})`}
                      </TableCell>
                      <TableCell>{glossary._count?.terms || 0}</TableCell>
                      <TableCell>{glossary._count?.shares || 0}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditGlossary(glossary);
                              setIsEditGlossaryOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteGlossary(glossary.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Edit Glossary Dialog */}
          <Dialog open={isEditGlossaryOpen} onOpenChange={setIsEditGlossaryOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Glossar bearbeiten</DialogTitle>
                <DialogDescription>
                  Bearbeiten Sie die Glossar-Details
                </DialogDescription>
              </DialogHeader>
              {editGlossary && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-glossary-name">Name*</Label>
                    <Input
                      id="edit-glossary-name"
                      value={editGlossary.name}
                      onChange={(e) =>
                        setEditGlossary({ ...editGlossary, name: e.target.value })
                      }
                      placeholder="Glossar-Name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-glossary-description">Beschreibung</Label>
                    <Input
                      id="edit-glossary-description"
                      value={editGlossary.description || ''}
                      onChange={(e) =>
                        setEditGlossary({ ...editGlossary, description: e.target.value })
                      }
                      placeholder="Kurze Beschreibung..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-glossary-system-prompt">KI-Anweisung (System Prompt)</Label>
                    <Textarea
                      id="edit-glossary-system-prompt"
                      value={editGlossary.systemPrompt || 'Du bist ein freundlicher Experte, der komplexe Themen einfach erklärt.'}
                      onChange={(e) =>
                        setEditGlossary({ ...editGlossary, systemPrompt: e.target.value })
                      }
                      placeholder="z.B. Du bist ein freundlicher SEO-Experte, der komplexe Themen einfach erklärt."
                      rows={4}
                      className="resize-none"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Diese Anweisung bestimmt, wie die KI die Begriffe erklärt.
                    </p>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditGlossaryOpen(false)}>
                  Abbrechen
                </Button>
                <Button onClick={handleEditGlossary}>Speichern</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="terms">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Begriffe</CardTitle>
                  <CardDescription>
                    Alle Begriffe im System
                  </CardDescription>
                </div>
                <Dialog open={isCreateTermOpen} onOpenChange={setIsCreateTermOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Neuer Begriff
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Neuen Begriff erstellen</DialogTitle>
                      <DialogDescription>
                        Erstellen Sie einen neuen Begriff in einem Glossar
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="new-term-glossary">Glossar*</Label>
                        <Select
                          value={newTerm.glossaryId}
                          onValueChange={(value) =>
                            setNewTerm({ ...newTerm, glossaryId: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Glossar auswählen" />
                          </SelectTrigger>
                          <SelectContent>
                            {glossaries.map((glossary) => (
                              <SelectItem key={glossary.id} value={String(glossary.id)}>
                                {glossary.name} ({glossary.user.email})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="new-term-name">Begriff*</Label>
                        <Input
                          id="new-term-name"
                          value={newTerm.term}
                          onChange={(e) =>
                            setNewTerm({ ...newTerm, term: e.target.value })
                          }
                          placeholder="z.B. SEO"
                        />
                      </div>
                      <div>
                        <Label htmlFor="new-term-definition">Definition*</Label>
                        <Textarea
                          id="new-term-definition"
                          value={newTerm.definition}
                          onChange={(e) =>
                            setNewTerm({ ...newTerm, definition: e.target.value })
                          }
                          placeholder="Kurze Definition des Begriffs..."
                          rows={3}
                          className="resize-none"
                        />
                      </div>
                      <div>
                        <Label htmlFor="new-term-price">Preis (optional)</Label>
                        <Input
                          id="new-term-price"
                          value={newTerm.price}
                          onChange={(e) =>
                            setNewTerm({ ...newTerm, price: e.target.value })
                          }
                          placeholder="z.B. ab 29€/Monat"
                        />
                      </div>
                      <div>
                        <Label htmlFor="new-term-url">Website-URL (optional)</Label>
                        <Input
                          id="new-term-url"
                          value={newTerm.websiteUrl}
                          onChange={(e) =>
                            setNewTerm({ ...newTerm, websiteUrl: e.target.value })
                          }
                          placeholder="https://example.com"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreateTermOpen(false)}>
                        Abbrechen
                      </Button>
                      <Button onClick={handleCreateTerm}>Erstellen</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Begriff</TableHead>
                    <TableHead>Glossar</TableHead>
                    <TableHead>Definition</TableHead>
                    <TableHead>Preis</TableHead>
                    <TableHead>Website</TableHead>
                    <TableHead>Besitzer</TableHead>
                    <TableHead className="text-right">Aktionen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {terms.map((term) => (
                    <TableRow key={term.id}>
                      <TableCell className="font-medium">
                        {term.term}
                      </TableCell>
                      <TableCell>
                        {term.glossary.icon && <span className="mr-1">{term.glossary.icon}</span>}
                        {term.glossary.name}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {term.definition}
                      </TableCell>
                      <TableCell>{term.price || '-'}</TableCell>
                      <TableCell>
                        {term.websiteUrl ? (
                          <a
                            href={term.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            Link
                          </a>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell>
                        {term.glossary.user.email}
                        {term.glossary.user.name && ` (${term.glossary.user.name})`}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditTerm(term);
                              setIsEditTermOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTerm(term.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Edit Term Dialog */}
          <Dialog open={isEditTermOpen} onOpenChange={setIsEditTermOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Begriff bearbeiten</DialogTitle>
                <DialogDescription>
                  Bearbeiten Sie die Begriff-Details
                </DialogDescription>
              </DialogHeader>
              {editTerm && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-term-glossary">Glossar</Label>
                    <Input
                      id="edit-term-glossary"
                      value={`${editTerm.glossary.icon || ''} ${editTerm.glossary.name}`}
                      disabled
                      className="bg-muted"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-term-name">Begriff*</Label>
                    <Input
                      id="edit-term-name"
                      value={editTerm.term}
                      onChange={(e) =>
                        setEditTerm({ ...editTerm, term: e.target.value })
                      }
                      placeholder="z.B. SEO"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-term-definition">Definition*</Label>
                    <Textarea
                      id="edit-term-definition"
                      value={editTerm.definition}
                      onChange={(e) =>
                        setEditTerm({ ...editTerm, definition: e.target.value })
                      }
                      placeholder="Kurze Definition des Begriffs..."
                      rows={3}
                      className="resize-none"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-term-price">Preis (optional)</Label>
                    <Input
                      id="edit-term-price"
                      value={editTerm.price || ''}
                      onChange={(e) =>
                        setEditTerm({ ...editTerm, price: e.target.value })
                      }
                      placeholder="z.B. ab 29€/Monat"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-term-url">Website-URL (optional)</Label>
                    <Input
                      id="edit-term-url"
                      value={editTerm.websiteUrl || ''}
                      onChange={(e) =>
                        setEditTerm({ ...editTerm, websiteUrl: e.target.value })
                      }
                      placeholder="https://example.com"
                    />
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditTermOpen(false)}>
                  Abbrechen
                </Button>
                <Button onClick={handleEditTerm}>Speichern</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="shares">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Glossar-Freigaben</CardTitle>
                  <CardDescription>
                    Weisen Sie Glossare Benutzern zu
                  </CardDescription>
                </div>
                <Dialog open={isShareGlossaryOpen} onOpenChange={setIsShareGlossaryOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Share2 className="mr-2 h-4 w-4" />
                      Glossar zuweisen
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Glossar einem Benutzer zuweisen</DialogTitle>
                      <DialogDescription>
                        Wählen Sie ein Glossar und einen Benutzer aus
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="glossary">Glossar</Label>
                        <Select
                          value={shareData.glossaryId}
                          onValueChange={(value) =>
                            setShareData({ ...shareData, glossaryId: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Glossar auswählen" />
                          </SelectTrigger>
                          <SelectContent>
                            {glossaries.map((glossary) => (
                              <SelectItem key={glossary.id} value={String(glossary.id)}>
                                {glossary.name} ({glossary.user.email})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="user">Benutzer</Label>
                        <Select
                          value={shareData.userId}
                          onValueChange={(value) =>
                            setShareData({ ...shareData, userId: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Benutzer auswählen" />
                          </SelectTrigger>
                          <SelectContent>
                            {users.map((user) => (
                              <SelectItem key={user.id} value={String(user.id)}>
                                {user.email} {user.name ? `(${user.name})` : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setIsShareGlossaryOpen(false)}
                      >
                        Abbrechen
                      </Button>
                      <Button onClick={handleShareGlossary}>Zuweisen</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Glossar</TableHead>
                    <TableHead>Besitzer</TableHead>
                    <TableHead>Geteilt mit</TableHead>
                    <TableHead>Datum</TableHead>
                    <TableHead className="text-right">Aktionen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shares.map((share) => (
                    <TableRow key={share.id}>
                      <TableCell className="font-medium">
                        {share.glossary.name}
                      </TableCell>
                      <TableCell>
                        {share.glossary.user.email}
                        {share.glossary.user.name && ` (${share.glossary.user.name})`}
                      </TableCell>
                      <TableCell>
                        {share.user.email}
                        {share.user.name && ` (${share.user.name})`}
                      </TableCell>
                      <TableCell>
                        {new Date(share.createdAt).toLocaleDateString('de-DE')}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveShare(share.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="testimonials">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Testimonials</CardTitle>
                <CardDescription>
                  Verwalten Sie Benutzer-Testimonials und deren Freigabestatus
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Autor</TableHead>
                    <TableHead>Nachricht</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Datum</TableHead>
                    <TableHead className="text-right">Aktionen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testimonials.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        Keine Testimonials vorhanden
                      </TableCell>
                    </TableRow>
                  ) : (
                    testimonials.map((testimonial) => (
                      <TableRow key={testimonial.id}>
                        <TableCell className="font-medium">
                          {testimonial.author}
                        </TableCell>
                        <TableCell className="max-w-md">
                          <div className="line-clamp-2">
                            {testimonial.message}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={testimonial.approved ? 'default' : 'secondary'}>
                            {testimonial.approved ? 'Freigegeben' : 'Ausstehend'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(testimonial.createdAt).toLocaleDateString('de-DE')}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {!testimonial.approved && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleApproveTestimonial(testimonial.id, true)}
                                className="text-green-600 hover:text-green-700"
                              >
                                Freigeben
                              </Button>
                            )}
                            {testimonial.approved && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleApproveTestimonial(testimonial.id, false)}
                                className="text-orange-600 hover:text-orange-700"
                              >
                                Zurückziehen
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteTestimonial(testimonial.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
