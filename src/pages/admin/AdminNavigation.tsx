import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase, NavigationMenu, Category } from '@/lib/supabase';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Plus, Trash2, Edit, GripVertical, Eye } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableItemProps {
  id: string;
  item: NavigationMenu;
  onEdit: (item: NavigationMenu) => void;
  onDelete: (id: string) => void;
}

function SortableItem({ id, item, onEdit, onDelete }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between p-4 bg-white border rounded-lg hover:shadow-md transition-shadow"
    >
      <div className="flex items-center space-x-4 flex-1">
        <div {...attributes} {...listeners} className="cursor-move">
          <GripVertical className="h-5 w-5 text-gray-400" />
        </div>
        <div className="flex-1">
          <p className="font-medium text-gray-900">{item.label}</p>
          <p className="text-sm text-gray-500">
            Type: {item.type} • Link: {item.link || 'N/A'}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {item.is_visible ? (
            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
              Visible
            </span>
          ) : (
            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
              Hidden
            </span>
          )}
          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
            Order: {item.display_order}
          </span>
        </div>
      </div>
      <div className="flex space-x-2 ml-4">
        <Button variant="outline" size="sm" onClick={() => onEdit(item)}>
          <Edit className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDelete(item.id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export default function AdminNavigation() {
  const [menMenus, setMenMenus] = useState<NavigationMenu[]>([]);
  const [womenMenus, setWomenMenus] = useState<NavigationMenu[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NavigationMenu | null>(null);
  const [activeTab, setActiveTab] = useState('men');

  const [formData, setFormData] = useState({
    label: '',
    type: 'link' as 'link' | 'category' | 'mega_menu',
    link: '',
    category_id: '',
    parent_id: '',
    display_order: 0,
    is_visible: true,
    gender: 'men' as 'men' | 'women',
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [menRes, womenRes, categoriesRes] = await Promise.all([
        supabase
          .from('navigation_menus')
          .select('*')
          .eq('gender', 'men')
          .order('display_order'),
        supabase
          .from('navigation_menus')
          .select('*')
          .eq('gender', 'women')
          .order('display_order'),
        supabase.from('categories').select('*').order('name'),
      ]);

      if (menRes.data) setMenMenus(menRes.data);
      if (womenRes.data) setWomenMenus(womenRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load navigation menus');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (!formData.label) {
        toast.error('Label is required');
        return;
      }

      const menuData = {
        label: formData.label,
        type: formData.type,
        link: formData.link || null,
        category_id: formData.category_id || null,
        parent_id: formData.parent_id || null,
        display_order: formData.display_order,
        is_visible: formData.is_visible,
        gender: formData.gender,
      };

      if (editingItem) {
        const { error } = await supabase
          .from('navigation_menus')
          .update(menuData)
          .eq('id', editingItem.id);

        if (error) throw error;
        toast.success('Menu item updated successfully');
      } else {
        const { error } = await supabase.from('navigation_menus').insert(menuData);

        if (error) throw error;
        toast.success('Menu item created successfully');
      }

      setDialogOpen(false);
      setEditingItem(null);
      setFormData({
        label: '',
        type: 'link',
        link: '',
        category_id: '',
        parent_id: '',
        display_order: 0,
        is_visible: true,
        gender: 'men',
      });
      loadData();
    } catch (error) {
      console.error('Error saving menu item:', error);
      toast.error('Failed to save menu item');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const { error } = await supabase.from('navigation_menus').delete().eq('id', id);

      if (error) throw error;
      toast.success('Menu item deleted successfully');
      loadData();
    } catch (error) {
      console.error('Error deleting menu item:', error);
      toast.error('Failed to delete menu item');
    }
  };

  const handleEdit = (item: NavigationMenu) => {
    setEditingItem(item);
    setFormData({
      label: item.label,
      type: item.type,
      link: item.link || '',
      category_id: item.category_id || '',
      parent_id: item.parent_id || '',
      display_order: item.display_order,
      is_visible: item.is_visible,
      gender: item.gender,
    });
    setDialogOpen(true);
  };

  const handleDragEnd = async (event: DragEndEvent, gender: 'men' | 'women') => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const items = gender === 'men' ? menMenus : womenMenus;
    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);

    const newItems = arrayMove(items, oldIndex, newIndex);

    // Update display_order for all items
    const updates = newItems.map((item, index) => ({
      id: item.id,
      display_order: index,
    }));

    if (gender === 'men') {
      setMenMenus(newItems);
    } else {
      setWomenMenus(newItems);
    }

    try {
      for (const update of updates) {
        await supabase
          .from('navigation_menus')
          .update({ display_order: update.display_order })
          .eq('id', update.id);
      }
      toast.success('Menu order updated');
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update menu order');
      loadData();
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Navigation Builder</h1>
            <p className="text-gray-600 mt-1">
              Create and manage navigation menus for Men and Women sections
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => window.open('/', '_blank')}>
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setEditingItem(null);
                    setFormData({
                      label: '',
                      type: 'link',
                      link: '',
                      category_id: '',
                      parent_id: '',
                      display_order: 0,
                      is_visible: true,
                      gender: activeTab as 'men' | 'women',
                    });
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Menu Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="label">Label *</Label>
                      <Input
                        id="label"
                        value={formData.label}
                        onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                        placeholder="e.g., New Arrivals"
                      />
                    </div>

                    <div>
                      <Label htmlFor="type">Type</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value: 'link' | 'category' | 'mega_menu') =>
                          setFormData({ ...formData, type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="link">Link</SelectItem>
                          <SelectItem value="category">Category</SelectItem>
                          <SelectItem value="mega_menu">Mega Menu</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="gender">Gender Section</Label>
                      <Select
                        value={formData.gender}
                        onValueChange={(value: 'men' | 'women') =>
                          setFormData({ ...formData, gender: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="men">Men</SelectItem>
                          <SelectItem value="women">Women</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="order">Display Order</Label>
                      <Input
                        id="order"
                        type="number"
                        value={formData.display_order}
                        onChange={(e) =>
                          setFormData({ ...formData, display_order: parseInt(e.target.value) })
                        }
                      />
                    </div>
                  </div>

                  {formData.type === 'link' && (
                    <div>
                      <Label htmlFor="link">Link URL</Label>
                      <Input
                        id="link"
                        value={formData.link}
                        onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                        placeholder="/products/new-arrivals"
                      />
                    </div>
                  )}

                  {formData.type === 'category' && (
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={formData.category_id}
                        onValueChange={(value) =>
                          setFormData({ ...formData, category_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={formData.is_visible}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, is_visible: checked })
                      }
                    />
                    <Label>Visible in navigation</Label>
                  </div>

                  <Button onClick={handleSave} className="w-full">
                    {editingItem ? 'Update Menu Item' : 'Create Menu Item'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="men">Men&apos;s Menu ({menMenus.length})</TabsTrigger>
            <TabsTrigger value="women">Women&apos;s Menu ({womenMenus.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="men" className="space-y-4 mt-6">
            {menMenus.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-gray-500">No menu items for Men&apos;s section</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Click &quot;Add Menu Item&quot; to create your first menu
                  </p>
                </CardContent>
              </Card>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(event) => handleDragEnd(event, 'men')}
              >
                <SortableContext
                  items={menMenus.map((m) => m.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {menMenus.map((item) => (
                      <SortableItem
                        key={item.id}
                        id={item.id}
                        item={item}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </TabsContent>

          <TabsContent value="women" className="space-y-4 mt-6">
            {womenMenus.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-gray-500">No menu items for Women&apos;s section</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Click &quot;Add Menu Item&quot; to create your first menu
                  </p>
                </CardContent>
              </Card>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(event) => handleDragEnd(event, 'women')}
              >
                <SortableContext
                  items={womenMenus.map((m) => m.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {womenMenus.map((item) => (
                      <SortableItem
                        key={item.id}
                        id={item.id}
                        item={item}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Navigation Builder Guide</CardTitle>
          </CardHeader>
          <CardContent className="text-blue-800">
            <ul className="list-disc list-inside space-y-2">
              <li>
                <strong>Link:</strong> Direct URL link (e.g., /products/new-arrivals)
              </li>
              <li>
                <strong>Category:</strong> Link to a specific product category
              </li>
              <li>
                <strong>Mega Menu:</strong> Large dropdown with multiple columns (coming soon)
              </li>
              <li>Drag items to reorder them in the navigation</li>
              <li>Toggle visibility to show/hide menu items without deleting</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}