import { useState, useEffect } from "react";
import { categoryApi, Category } from "../../lib/categoryApi";
import { useAuth } from "../../contexts/AuthContext";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { Badge } from "../../components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Plus, Edit, Trash2, FolderTree, Folder, Search, ChevronDown, ChevronRight } from "lucide-react";
import { toast } from "sonner";

export function CategoryManagement() {
  const { user } = useAuth();
  const isAdmin = user?.is_admin || false;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"default" | "custom">("default");
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Form states
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [formData, setFormData] = useState({
    name: "",
    category_level: "main" as "main" | "sub",
    parent_id: "",
    is_default: false,
  });

  useEffect(() => {
    fetchCategories();
  }, [activeTab]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      // Pass is_default parameter based on active tab
      const isDefault = activeTab === "default";
      console.log(`🔍 Fetching categories with is_default=${isDefault}`);
      const response = await categoryApi.getCategories(isDefault);
      console.log(`📦 API Response:`, response);
      console.log(`📋 Categories:`, response.data?.categories);
      setCategories(response.data?.categories || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await categoryApi.createCategory({
        name: formData.name,
        category_level: formData.category_level,
        parent_id: formData.parent_id || undefined,
        is_default: formData.is_default,
      });
      toast.success("Category created successfully");
      setIsCreateDialogOpen(false);
      resetForm();
      fetchCategories();
    } catch (error: any) {
      console.error("Failed to create category:", error);
      toast.error(error.response?.data?.error || "Failed to create category");
    }
  };

  const handleUpdate = async () => {
    if (!selectedCategory) return;
    try {
      await categoryApi.updateCategory(selectedCategory.id.toString(), {
        name: formData.name,
      });
      toast.success("Category updated successfully");
      setIsEditDialogOpen(false);
      resetForm();
      fetchCategories();
    } catch (error: any) {
      console.error("Failed to update category:", error);
      toast.error(error.response?.data?.error || "Failed to update category");
    }
  };

  const handleDelete = async () => {
    if (!selectedCategory) return;
    try {
      await categoryApi.deleteCategory(selectedCategory.id.toString());
      toast.success("Category deleted successfully");
      setIsDeleteDialogOpen(false);
      setSelectedCategory(null);
      fetchCategories();
    } catch (error: any) {
      console.error("Failed to delete category:", error);
      toast.error(error.response?.data?.error || "Failed to delete category");
    }
  };

  const openCreateDialog = () => {
    resetForm();
    setFormData({ ...formData, is_default: activeTab === "default" });
    setIsCreateDialogOpen(true);
  };

  const openEditDialog = (category: Category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      category_level: category.category_level,
      parent_id: category.parent_id || "",
      is_default: category.is_default,
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (category: Category) => {
    setSelectedCategory(category);
    setIsDeleteDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      category_level: "main",
      parent_id: "",
      is_default: false,
    });
    setSelectedCategory(null);
  };

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const canModify = (category: Category) => {
    if (category.is_default) {
      return isAdmin; // Only admins can modify default categories
    }
    return true; // Users can modify their own custom categories
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Category Management
          </h2>
          <p className="text-muted-foreground">
            Manage your product categories{" "}
            {isAdmin && "and system default categories"}
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          disabled={activeTab === "default" && !isAdmin}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "default" | "custom")}
      >
        <TabsList>
          <TabsTrigger value="default">
            <FolderTree className="mr-2 h-4 w-4" />
            Default Categories {!isAdmin && "(Read-only)"}
          </TabsTrigger>
          <TabsTrigger value="custom">
            <Folder className="mr-2 h-4 w-4" />
            My Custom Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="default" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search default categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading categories...</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FolderTree className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">
                  No default categories found
                </p>
                <p className="text-sm text-muted-foreground">
                  {isAdmin
                    ? "Create your first default category"
                    : "No system categories available yet"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {filteredCategories
                .filter((c) => c.category_level === "main")
                .map((category) => {
                  const subCategories = filteredCategories.filter(
                    (c) => c.parent_id === category.id.toString()
                  );
                  const isExpanded = expandedCategories[category.id.toString()] || false;
                  const toggleExpand = () => {
                    setExpandedCategories(prev => ({
                      ...prev,
                      [category.id.toString()]: !isExpanded
                    }));
                  };

                  return (
                    <div key={category.id}>
                      {/* Main Category */}
                      <Card>
                        <CardHeader className="py-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              {subCategories.length > 0 && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={toggleExpand}
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                              )}
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <CardTitle className="text-base">
                                    {category.name}
                                  </CardTitle>
                                  <Badge variant="default">Main</Badge>
                                  <Badge variant="outline">Default</Badge>
                                  {subCategories.length > 0 && (
                                    <Badge variant="secondary">
                                      {subCategories.length} sub
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Created:{" "}
                                  {new Date(category.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            {canModify(category) && (
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openEditDialog(category)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openDeleteDialog(category)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardHeader>
                      </Card>

                      {/* Sub-categories */}
                      {isExpanded && subCategories.length > 0 && (
                        <div className="ml-12 mt-2 space-y-2">
                          {subCategories.map((subCat) => (
                            <Card key={subCat.id} className="bg-muted/30">
                              <CardHeader className="py-2">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <CardTitle className="text-sm">
                                        {subCat.name}
                                      </CardTitle>
                                      <Badge variant="secondary" className="text-xs">
                                        Sub
                                      </Badge>
                                      <Badge variant="outline" className="text-xs">
                                        Default
                                      </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      Created:{" "}
                                      {new Date(subCat.created_at).toLocaleDateString()}
                                    </p>
                                  </div>
                                  {canModify(subCat) && (
                                    <div className="flex gap-1">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7"
                                        onClick={() => openEditDialog(subCat)}
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7"
                                        onClick={() => openDeleteDialog(subCat)}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </CardHeader>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search custom categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading categories...</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Folder className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No custom categories yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first custom category to get started
                </p>
                <Button onClick={openCreateDialog}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Custom Category
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {filteredCategories
                .filter((c) => c.category_level === "main")
                .map((category) => {
                  const subCategories = filteredCategories.filter(
                    (c) => c.parent_id === category.id.toString()
                  );
                  const isExpanded = expandedCategories[category.id.toString()] || false;
                  const toggleExpand = () => {
                    setExpandedCategories(prev => ({
                      ...prev,
                      [category.id.toString()]: !isExpanded
                    }));
                  };

                  return (
                    <div key={category.id}>
                      {/* Main Category */}
                      <Card>
                        <CardHeader className="py-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              {subCategories.length > 0 && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={toggleExpand}
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                              )}
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <CardTitle className="text-base">
                                    {category.name}
                                  </CardTitle>
                                  <Badge variant="default">Main</Badge>
                                  <Badge variant="outline">Custom</Badge>
                                  {subCategories.length > 0 && (
                                    <Badge variant="secondary">
                                      {subCategories.length} sub
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Created:{" "}
                                  {new Date(category.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(category)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openDeleteDialog(category)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>

                      {/* Sub-categories */}
                      {isExpanded && subCategories.length > 0 && (
                        <div className="ml-12 mt-2 space-y-2">
                          {subCategories.map((subCat) => (
                            <Card key={subCat.id} className="bg-muted/30">
                              <CardHeader className="py-2">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <CardTitle className="text-sm">
                                        {subCat.name}
                                      </CardTitle>
                                      <Badge variant="secondary" className="text-xs">
                                        Sub
                                      </Badge>
                                      <Badge variant="outline" className="text-xs">
                                        Custom
                                      </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      Created:{" "}
                                      {new Date(subCat.created_at).toLocaleDateString()}
                                    </p>
                                  </div>
                                  <div className="flex gap-1">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-7 w-7"
                                      onClick={() => openEditDialog(subCat)}
                                    >
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-7 w-7"
                                      onClick={() => openDeleteDialog(subCat)}
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                              </CardHeader>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Category Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Category</DialogTitle>
            <DialogDescription>
              Add a new {activeTab === "default" ? "default" : "custom"}{" "}
              category to organize your products
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="name">Category Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Electronics, Fashion, Home & Garden"
              />
            </div>
            <div>
              <Label htmlFor="category_level">Category Level</Label>
              <Select
                value={formData.category_level}
                onValueChange={(value: "main" | "sub") =>
                  setFormData({ ...formData, category_level: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">Main Category</SelectItem>
                  <SelectItem value="sub">Sub-Category</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.category_level === "sub" && (
              <div>
                <Label htmlFor="parent_id">Parent Category</Label>
                <Select
                  value={formData.parent_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, parent_id: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories
                      .filter((c) => c.category_level === "main")
                      .map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          {c.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {isAdmin && (
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_default"
                  checked={formData.is_default}
                  onChange={(e) =>
                    setFormData({ ...formData, is_default: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="is_default" className="font-normal">
                  Make this a system default category
                </Label>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={!formData.name}>
              Create Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Category Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Update category information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-name">Category Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Category name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={!formData.name}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the category "
              {selectedCategory?.name}".
              {selectedCategory?.category_level === "main" &&
                " All sub-categories will also be deleted."}
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default CategoryManagement;
