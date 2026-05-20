
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PlusCircle, Trash2, BookOpen, Lock, Key } from "lucide-react";
import { toast } from "sonner";
import type { Glossary, GlossaryType } from "@/lib/types";

interface GlossarySelectorProps {
  selectedGlossaryId: number | null;
  onGlossaryChange: (glossaryId: number) => void;
  canCreateGlossaries?: boolean;
}

export function GlossarySelector({
  selectedGlossaryId,
  onGlossaryChange,
  canCreateGlossaries = false,
}: GlossarySelectorProps) {
  const [glossaries, setGlossaries] = useState<(Glossary & { _count?: { terms: number } })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newGlossary, setNewGlossary] = useState({
    name: "",
    description: "",
    icon: "📚",
    type: "STANDARD" as GlossaryType,
    isPrivate: false,
  });

  const emojiOptions = ["📚", "🔍", "💡", "🎯", "📦", "🚀", "🌐", "⚡", "🎨", "🔧"];

  useEffect(() => {
    loadGlossaries();
  }, []);

  const loadGlossaries = async () => {
    try {
      const response = await fetch("/api/glossaries");
      if (response.ok) {
        const data = await response.json();
        setGlossaries(data);
        
        // Auto-select first glossary if none selected
        if (!selectedGlossaryId && data.length > 0) {
          onGlossaryChange(data[0].id);
        }
      }
    } catch (error) {
      console.error("Error loading glossaries:", error);
      toast.error("Fehler beim Laden der Glossare");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateGlossary = async () => {
    if (!newGlossary.name.trim()) {
      toast.error("Bitte geben Sie einen Namen ein");
      return;
    }

    try {
      const response = await fetch("/api/glossaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newGlossary),
      });

      if (response.ok) {
        const createdGlossary = await response.json();
        toast.success("Glossar erfolgreich erstellt");
        setIsDialogOpen(false);
        setNewGlossary({ name: "", description: "", icon: "📚", type: "STANDARD", isPrivate: false });
        await loadGlossaries();
        onGlossaryChange(createdGlossary.id);
      } else {
        const error = await response.json();
        toast.error(error.error || "Fehler beim Erstellen des Glossars");
      }
    } catch (error) {
      console.error("Error creating glossary:", error);
      toast.error("Fehler beim Erstellen des Glossars");
    }
  };

  const handleDeleteGlossary = async (id: number, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (!confirm("Möchten Sie dieses Glossar wirklich löschen? Alle zugehörigen Begriffe werden ebenfalls gelöscht.")) {
      return;
    }

    try {
      const response = await fetch(`/api/glossaries?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Glossar erfolgreich gelöscht");
        await loadGlossaries();
        
        // Select first remaining glossary
        const remaining = glossaries.filter(g => g.id !== id);
        if (remaining.length > 0 && selectedGlossaryId === id) {
          onGlossaryChange(remaining[0].id!);
        }
      } else {
        const error = await response.json();
        toast.error(error.error || "Fehler beim Löschen des Glossars");
      }
    } catch (error) {
      console.error("Error deleting glossary:", error);
      toast.error("Fehler beim Löschen des Glossars");
    }
  };

  if (isLoading) {
    return <div className="animate-pulse h-10 bg-muted rounded-md w-64"></div>;
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground">Glossar:</span>
      </div>
      
      <Select
        value={selectedGlossaryId?.toString()}
        onValueChange={(value) => {
          const glossaryId = parseInt(value);
          const selectedGlossary = glossaries.find(g => g.id === glossaryId);
          
          // Google Analytics Event: Glossar ausgewählt
          if (typeof window !== 'undefined' && (window as any).gtag && selectedGlossary) {
            (window as any).gtag('event', 'Glossar_ausgewählt', {
              glossar_name: selectedGlossary.name,
              glossar_typ: selectedGlossary.type === 'KEYWORD' ? 'SEO-Keyword' : 'Standard',
              glossar_id: glossaryId,
              anzahl_begriffe: selectedGlossary._count?.terms || 0,
              seite: 'Hauptseite'
            });
          }
          
          onGlossaryChange(glossaryId);
        }}
      >
        <SelectTrigger className="w-[450px] bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
          <SelectValue placeholder="Glossar auswählen..." />
        </SelectTrigger>
        <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
          {glossaries.map((glossary) => (
            <SelectItem key={glossary.id} value={glossary.id!.toString()}>
              <div className="flex items-center justify-between w-full group">
                <span className="flex items-center gap-2">
                  <span className="text-lg">{glossary.icon || "📚"}</span>
                  <span>{glossary.name}</span>
                  {glossary.type === "KEYWORD" && (
                    <Key className="h-3 w-3 text-amber-500" />
                  )}
                  {glossary.isPrivate && (
                    <Lock className="h-3 w-3 text-muted-foreground" />
                  )}
                  {glossary._count && (
                    <span className="text-xs text-muted-foreground">
                      ({glossary._count.terms} Begriffe)
                    </span>
                  )}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity ml-2"
                  onClick={(e) => handleDeleteGlossary(glossary.id!, e)}
                >
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {canCreateGlossaries && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <PlusCircle className="h-4 w-4 mr-2" />
              Neues Glossar
            </Button>
          </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Neues Glossar erstellen</DialogTitle>
            <DialogDescription>
              Erstellen Sie ein neues Glossar für eine bestimmte Kategorie von Fachbegriffen.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                placeholder="z.B. SEO Fachbegriffe"
                value={newGlossary.name}
                onChange={(e) =>
                  setNewGlossary({ ...newGlossary, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Beschreibung (optional)</Label>
              <Textarea
                id="description"
                placeholder="Kurze Beschreibung des Glossars..."
                value={newGlossary.description}
                onChange={(e) =>
                  setNewGlossary({ ...newGlossary, description: e.target.value })
                }
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Icon auswählen</Label>
              <div className="flex flex-wrap gap-2">
                {emojiOptions.map((emoji) => (
                  <Button
                    key={emoji}
                    type="button"
                    variant={newGlossary.icon === emoji ? "default" : "outline"}
                    className="h-10 w-10 text-lg p-0"
                    onClick={() => setNewGlossary({ ...newGlossary, icon: emoji })}
                  >
                    {emoji}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Glossar-Typ</Label>
              <RadioGroup
                value={newGlossary.type}
                onValueChange={(value) =>
                  setNewGlossary({ ...newGlossary, type: value as GlossaryType })
                }
              >
                <div className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="STANDARD" id="standard" />
                  <div className="flex-1">
                    <Label htmlFor="standard" className="cursor-pointer font-medium">
                      Standard Glossar
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Für allgemeine Fachbegriffe, Definitionen und Erklärungen
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="KEYWORD" id="keyword" />
                  <div className="flex-1 flex items-start gap-2">
                    <div className="flex-1">
                      <Label htmlFor="keyword" className="cursor-pointer font-medium flex items-center gap-2">
                        <Key className="h-4 w-4 text-amber-500" />
                        SEO Keyword-Glossar
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        Speziell für SEO-Keywords mit Suchvolumen, Schwierigkeit und Long-Tail-Varianten
                      </p>
                    </div>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-start gap-3">
                <Lock className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <Label htmlFor="private" className="cursor-pointer font-medium">
                    Privates Glossar
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Nur Sie können dieses Glossar sehen und bearbeiten
                  </p>
                </div>
              </div>
              <Switch
                id="private"
                checked={newGlossary.isPrivate}
                onCheckedChange={(checked) =>
                  setNewGlossary({ ...newGlossary, isPrivate: checked })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleCreateGlossary}>Erstellen</Button>
          </DialogFooter>
        </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
