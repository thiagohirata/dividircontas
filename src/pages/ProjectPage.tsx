
import { useParams } from 'react-router-dom';
import { useStore } from '../store';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Card, Title, Text, Button, Modal, TextInput, NumberInput, Select, MultiSelect, Table, Container, Group, Badge, ActionIcon, TagsInput } from '@mantine/core';
import { IconPencil, IconTrash } from '@tabler/icons-react';

function ProjectPage() {
  const { id } = useParams();
  const { projects, updatePersonName, updateProjectPeople, updateItem, deleteItem } = useStore();
  const project = projects.find((p) => p.id === id);

  // Add/Edit Item Modal
  const [itemModalOpened, setItemModalOpened] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [description, setDescription] = useState('');
  const [value, setValue] = useState(0);
  const [paidBy, setPaidBy] = useState(project ? project.people[0] : '');
  const [tags, setTags] = useState([]);

  // Rename Person Modal
  const [renameModalOpened, setRenameModalOpened] = useState(false);
  const [personToRename, setPersonToRename] = useState('');
  const [newPersonName, setNewPersonName] = useState('');

  // Edit People Modal
  const [peopleModalOpened, setPeopleModalOpened] = useState(false);
  const [people, setPeople] = useState(project ? project.people : []);


  if (!project) {
    return <div>Project not found</div>;
  }

  const allTags = [...new Set(project.items.flatMap((item) => item.tags))];

  const handleOpenAddItemModal = () => {
    setIsEditing(false);
    setEditingItem(null);
    setDescription('');
    setValue(0);
    setPaidBy(project.people[0]);
    setTags([]);
    setItemModalOpened(true);
  };

  const handleOpenEditItemModal = (item) => {
    setIsEditing(true);
    setEditingItem(item);
    setDescription(item.description);
    setValue(item.value);
    setPaidBy(item.paidBy);
    setTags(item.tags);
    setItemModalOpened(true);
  };

  const handleItemSubmit = () => {
    if (isEditing && editingItem) {
      updateItem(project.id, editingItem.id, { description, value, paidBy, tags });
    } else {
      const newItem = { id: uuidv4(), description, value, paidBy, tags };
      project.items.push(newItem); // This is a temporary solution, ideally the store should handle adding
    }
    setItemModalOpened(false);
  };

  const handleDeleteItem = (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      deleteItem(project.id, itemId);
    }
  };

  const handleOpenRenameModal = (person) => {
    setPersonToRename(person);
    setNewPersonName(person);
    setRenameModalOpened(true);
  };

  const handleRenamePerson = () => {
    if (newPersonName.trim() && newPersonName.trim() !== personToRename) {
      updatePersonName(project.id, personToRename, newPersonName.trim());
    }
    setRenameModalOpened(false);
  };

  const handleOpenPeopleModal = () => {
    setPeople(project.people);
    setPeopleModalOpened(true);
  };

  const handleUpdatePeople = () => {
    updateProjectPeople(project.id, people);
    setPeopleModalOpened(false);
  };

  const totalValue = project.items.reduce((acc, item) => acc + item.value, 0);
  const perPerson = totalValue / (project.people.length || 1);

  const balances = project.people.map(person => {
    const paid = project.items.filter(item => item.paidBy === person).reduce((acc, item) => acc + item.value, 0);
    return { person, balance: paid - perPerson };
  });

  return (
    <Container size="md" style={{ marginTop: '2rem' }}>
      <Card shadow="sm" p="lg">
        <Title order={1} align="center" mb="lg">
          {project.name}
        </Title>

        <Group position="apart" mb="md">
          <Title order={3}>People</Title>
          <Button onClick={handleOpenPeopleModal}>Edit People</Button>
        </Group>
        <Table mb="lg">
          <thead>
            <tr>
              <th>Person</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {balances.map(({ person, balance }) => (
              <tr key={person}>
                <td onClick={() => handleOpenRenameModal(person)} style={{ cursor: 'pointer' }}>
                  {person} <ActionIcon size="sm"><IconPencil size={14} /></ActionIcon>
                </td>
                <td style={{ color: balance >= 0 ? 'green' : 'red' }}>
                  {balance.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        <Group position="apart" mb="md">
          <Title order={3}>Items</Title>
          <Button onClick={handleOpenAddItemModal}>Add Item</Button>
        </Group>

        {project.items.length === 0 ? (
          <Text align="center">No items yet. Add one!</Text>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Value</th>
                <th>Paid By</th>
                <th>Tags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {project.items.map(item => (
                <tr key={item.id}>
                  <td>{item.description}</td>
                  <td>{item.value.toFixed(2)}</td>
                  <td>{item.paidBy}</td>
                  <td>{item.tags.map(tag => <Badge key={tag} mr={5}>{tag}</Badge>)}</td>
                  <td>
                    <Group spacing="xs">
                      <ActionIcon onClick={() => handleOpenEditItemModal(item)}><IconPencil size={16} /></ActionIcon>
                      <ActionIcon onClick={() => handleDeleteItem(item.id)} color="red"><IconTrash size={16} /></ActionIcon>
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td><b>Total</b></td>
                <td><b>{totalValue.toFixed(2)}</b></td>
                <td colSpan={3}></td>
              </tr>
            </tfoot>
          </Table>
        )}
      </Card>

      {/* Add/Edit Item Modal */}
      <Modal opened={itemModalOpened} onClose={() => setItemModalOpened(false)} title={isEditing ? 'Edit Item' : 'Add New Item'}>
        <TextInput label="Description" placeholder="Enter item description" value={description} onChange={(e) => setDescription(e.currentTarget.value)} required mb="md" />
        <NumberInput label="Value" value={value} onChange={(val) => setValue(val || 0)} min={0} precision={2} required mb="md" />
        <Select label="Paid By" data={project.people} value={paidBy} onChange={(val) => setPaidBy(val || project.people[0])} required mb="md" />
        <MultiSelect label="Tags" data={allTags} value={tags} onChange={setTags} creatable searchable getCreateLabel={(query) => `+ Create ${query}`} mb="lg" />
        <Button onClick={handleItemSubmit} fullWidth>
          {isEditing ? 'Save Changes' : 'Add Item'}
        </Button>
      </Modal>

      {/* Rename Person Modal */}
      <Modal opened={renameModalOpened} onClose={() => setRenameModalOpened(false)} title="Rename Person">
        <TextInput label="New Name" value={newPersonName} onChange={(event) => setNewPersonName(event.currentTarget.value)} placeholder="Enter the new name" required />
        <Button onClick={handleRenamePerson} fullWidth mt="md">Save</Button>
      </Modal>

      {/* Edit People Modal */}
      <Modal opened={peopleModalOpened} onClose={() => setPeopleModalOpened(false)} title="Edit People">
          <TagsInput
            label="People"
            value={people}
            onChange={setPeople}
            placeholder="Add or remove people"
            mb="md"
          />
        <Button onClick={handleUpdatePeople} fullWidth>Save</Button>
      </Modal>

    </Container>
  );
}

export default ProjectPage;
