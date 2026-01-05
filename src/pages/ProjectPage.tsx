
import { useParams } from 'react-router-dom';
import { useStore } from '../store';
import { useState, useMemo, useEffect } from 'react';
import { Card, Title, Text, Button, Modal, TextInput, NumberInput, Select, MultiSelect, Table, Container, Group, Badge, ActionIcon, SimpleGrid, Switch } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { IconPencil, IconTrash, IconBraces, IconSettings, IconCirclePlus } from '@tabler/icons-react';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(amount);
};

function ProjectPage() {
    const { id: projectId } = useParams();
    const { projects, updateProject, addItem, updateItem, deleteItem, addPayment, updatePayment, deletePayment, getProjectAsState } = useStore();
    const project = useStore(state => state.projects.find(p => p.id === projectId));
    const clipboard = useClipboard({ timeout: 500 });

    // Item Modal State
    const [itemModalOpened, setItemModalOpened] = useState(false);
    const [isEditingItem, setIsEditingItem] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [description, setDescription] = useState('');
    const [value, setValue] = useState(0);
    const [paidBy, setPaidBy] = useState(null);
    const [tags, setTags] = useState([]);

    // Families Modal State
    const [familiesModalOpened, setFamiliesModalOpened] = useState(false);
    const [editedFamilies, setEditedFamilies] = useState([]);
    const [newFamilyName, setNewFamilyName] = useState('');

    // Payment Modal State
    const [paymentModalOpened, setPaymentModalOpened] = useState(false);
    const [isEditingPayment, setIsEditingPayment] = useState(false);
    const [editingPayment, setEditingPayment] = useState(null);
    const [paymentFrom, setPaymentFrom] = useState(null);
    const [paymentTo, setPaymentTo] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState(0);
    const [paymentPaid, setPaymentPaid] = useState(false);

    useEffect(() => {
        if (project) {
            if (project.families.length > 0) {
                setPaidBy(project.families[0].id);
                setPaymentFrom(project.families[0].id);
                setPaymentTo(project.families.length > 1 ? project.families[1].id : null);
            }
        }
    }, [project]);

    if (!project) {
        return <Container pt="xl"><Text>Project not found or is loading...</Text></Container>;
    }

    const { families, items, payments } = project;

    const totalMembers = useMemo(() => families.reduce((acc, f) => acc + f.members, 0), [families]);
    const totalValue = useMemo(() => items.reduce((acc, i) => acc + i.value, 0), [items]);
    const valuePerPerson = totalMembers > 0 ? totalValue / totalMembers : 0;

    const balances = useMemo(() => {
        return families.map(family => {
            const paid = items.filter(item => item.paidBy === family.id).reduce((acc, item) => acc + item.value, 0);
            const cost = valuePerPerson * family.members;
            const sent = payments.filter(p => p.from === family.id).reduce((acc, p) => acc + p.amount, 0);
            const received = payments.filter(p => p.to === family.id).reduce((acc, p) => acc + p.amount, 0);
            return { ...family, balance: paid - cost + sent - received };
        });
    }, [families, items, payments, valuePerPerson]);

    const familyNameMap = useMemo(() => Object.fromEntries(families.map(f => [f.id, f.name])), [families]);

    // ITEM MODAL HANDLERS
    const handleOpenAddItemModal = () => {
        setIsEditingItem(false);
        setEditingItem(null);
        setDescription('');
        setValue(0);
        setPaidBy(families.length > 0 ? families[0].id : null);
        setTags([]);
        setItemModalOpened(true);
    };

    const handleOpenEditItemModal = (item) => {
        setIsEditingItem(true);
        setEditingItem(item);
        setDescription(item.description);
        setValue(item.value);
        setPaidBy(item.paidBy);
        setTags(item.tags);
        setItemModalOpened(true);
    };

    const handleItemSubmit = () => {
        const itemData = { description, value, paidBy, tags };
        if (isEditingItem && editingItem) {
            updateItem(projectId, editingItem.id, itemData);
        } else {
            addItem(projectId, itemData);
        }
        setItemModalOpened(false);
    };

    // FAMILY MODAL HANDLERS
    const handleOpenFamiliesModal = () => {
        setEditedFamilies(JSON.parse(JSON.stringify(project.families)));
        setFamiliesModalOpened(true);
    };

    const handleFamilyChange = (familyId, field, value) => {
        setEditedFamilies(editedFamilies.map(f => f.id === familyId ? { ...f, [field]: value } : f));
    };

    const handleAddNewFamily = () => {
        if (newFamilyName.trim() !== '') {
            const newFamily = { id: `new-${Date.now()}`, name: newFamilyName, members: 1 }; // Temp ID
            setEditedFamilies([...editedFamilies, newFamily]);
            setNewFamilyName('');
        }
    };

    const handleRemoveFamily = (familyId) => {
        setEditedFamilies(editedFamilies.filter(f => f.id !== familyId));
    };

    const handleSaveFamilies = () => {
        updateProject(projectId, { families: editedFamilies });
        setFamiliesModalOpened(false);
    };

    // PAYMENT MODAL HANDLERS
    const handleOpenAddPaymentModal = () => {
        setIsEditingPayment(false);
        setEditingPayment(null);
        setPaymentFrom(families.length > 0 ? families[0].id : null);
        setPaymentTo(families.length > 1 ? families[1].id : null);
        setPaymentAmount(0);
        setPaymentPaid(false);
        setPaymentModalOpened(true);
    };

    const handleOpenEditPaymentModal = (payment) => {
        setIsEditingPayment(true);
        setEditingPayment(payment);
        setPaymentFrom(payment.from);
        setPaymentTo(payment.to);
        setPaymentAmount(payment.amount);
        setPaymentPaid(payment.paid);
        setPaymentModalOpened(true);
    };

    const handlePaymentSubmit = () => {
        const paymentData = { from: paymentFrom, to: paymentTo, amount: paymentAmount, paid: paymentPaid };
        if (isEditingPayment && editingPayment) {
            updatePayment(projectId, editingPayment.id, paymentData);
        } else {
            addPayment(projectId, paymentData);
        }
        setPaymentModalOpened(false);
    };

    const allTags = [...new Set(items.flatMap((item) => item.tags))];

    return (
        <Container size="md">
            <Card shadow="sm" p="lg">
                <Group position="apart" mb="lg">
                    <Title order={1} align="center">
                        {project.name}
                    </Title>
                    <ActionIcon
                        onClick={() => clipboard.copy(getProjectAsState(projectId))}
                        variant="subtle"
                        radius="xl"
                        color="gray"
                        aria-label="Copy state">
                        <IconBraces size={20} />
                    </ActionIcon>
                </Group>

                <Group position="apart" mb="md">
                    <Title order={3}>Families</Title>
                    <ActionIcon variant="subtle" radius="xl"
                        color="gray" aria-label="New family" onClick={handleOpenFamiliesModal} >
                        <IconSettings size={16} />
                    </ActionIcon>
                </Group>
                <Table mb="lg">
                    <thead>
                        <tr>
                            <th>Family</th>
                            <th>Members</th>
                            <th>Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {balances.map((family) => (
                            <tr key={family.id}>
                                <td>{family.name}</td>
                                <td>{family.members}</td>
                                <td style={{ color: family.balance >= 0 ? 'green' : 'red' }}>
                                    {formatCurrency(family.balance)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>

                <Group position="apart" mb="md">
                    <Title order={3}>Expenses</Title>
                    <ActionIcon radius="xl"
                        color="gray" aria-label="New expense" variant="subtle" onClick={handleOpenAddItemModal}><IconCirclePlus size={16} /></ActionIcon >
                </Group>

                {items.length === 0 ? (
                    <Text align="center">No expense yet. Add one!</Text>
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
                            {items.map(item => (
                                <tr key={item.id}>
                                    <td>{item.description}</td>
                                    <td>{formatCurrency(item.value)}</td>
                                    <td>{familyNameMap[item.paidBy] || 'N/A'}</td>
                                    <td>{item.tags.map(tag => <Badge key={tag} mr={5}>{tag}</Badge>)}</td>
                                    <td>
                                        <Group gap="xs">
                                            <ActionIcon radius="xl"
                                                color="gray" aria-label="Edit expense" variant="subtle" onClick={() => handleOpenEditItemModal(item)}><IconPencil size={16} /></ActionIcon>
                                            <ActionIcon radius="xl"
                                                color="gray" variant="subtle" aria-label="Delete expense" onClick={() => deleteItem(projectId, item.id)}><IconTrash size={16} /></ActionIcon>
                                        </Group>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td><b>Total</b></td>
                                <td><b>{formatCurrency(totalValue)}</b></td>
                                <td colSpan={3}></td>
                            </tr>
                            <tr>
                                <td><b>Price per person</b></td>
                                <td><b>{formatCurrency(valuePerPerson)}</b></td>
                                <td colSpan={3}></td>
                            </tr>
                        </tfoot>
                    </Table>
                )}

                <Group position="apart" mb="md" mt="xl">
                    <Title order={3}>Payments</Title>
                    <ActionIcon radius="xl"
                        color="gray" aria-label="Add payment" variant="subtle" onClick={handleOpenAddPaymentModal}><IconCirclePlus size={16} /></ActionIcon>
                </Group>

                {payments.length === 0 ? (
                    <Text align="center">No payments yet.</Text>
                ) : (
                    <Table>
                        <thead>
                            <tr>
                                <th>From</th>
                                <th>To</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map(p => (
                                <tr key={p.id}>
                                    <td>{familyNameMap[p.from]}</td>
                                    <td>{familyNameMap[p.to]}</td>
                                    <td>{formatCurrency(p.amount)}</td>
                                    <td>{p.paid ? <Badge color="green">Paid</Badge> : <Badge color="orange">Pending</Badge>}</td>
                                    <td>
                                        <Group gap="xs">
                                            <ActionIcon radius="xl"
                                                color="gray" aria-label="Edit payment" variant="subtle" onClick={() => handleOpenEditPaymentModal(p)}><IconPencil size={16} /></ActionIcon>
                                            <ActionIcon radius="xl"
                                                color="gray" aria-label="Delete payment" variant="subtle" onClick={() => deletePayment(projectId, p.id)}><IconTrash size={16} /></ActionIcon>
                                        </Group>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Card>

            {/* Item Modal */}
            <Modal opened={itemModalOpened} onClose={() => setItemModalOpened(false)} title={isEditingItem ? 'Edit Item' : 'Add New Item'}>
                <TextInput label="Description" placeholder="Enter item description" value={description} onChange={(e) => setDescription(e.currentTarget.value)} required mb="md" />
                <NumberInput label="Value" value={value} onChange={(val) => setValue(val || 0)} min={0} precision={2} required mb="md" />
                <Select
                    label="Paid By"
                    data={families.map(f => ({ value: f.id, label: f.name }))}
                    value={paidBy}
                    onChange={setPaidBy}
                    required
                    mb="md"
                />
                <MultiSelect label="Tags" data={allTags} value={tags} onChange={setTags} creatable searchable getCreateLabel={(query) => `+ Create ${query}`} mb="lg" />
                <Button onClick={handleItemSubmit} fullWidth>
                    {isEditingItem ? 'Save Changes' : 'Add Item'}
                </Button>
            </Modal>

            {/* Manage Families Modal */}
            <Modal opened={familiesModalOpened} onClose={() => setFamiliesModalOpened(false)} title="Manage Families" size="lg">
                {editedFamilies.map((family) => (
                    <SimpleGrid key={family.id} cols={3} spacing="sm" mb="sm" verticalSpacing="xs">
                        <TextInput
                            placeholder="Family Name"
                            value={family.name}
                            onChange={(e) => handleFamilyChange(family.id, 'name', e.currentTarget.value)}
                        />
                        <NumberInput
                            placeholder="Members"
                            value={family.members}
                            onChange={(val) => handleFamilyChange(family.id, 'members', val || 1)}
                            min={1}
                        />
                        <ActionIcon variant="subtle" color="red" onClick={() => handleRemoveFamily(family.id)}>
                            <IconTrash size={16} />
                        </ActionIcon>
                    </SimpleGrid>
                ))}
                <Group grow mt="md">
                    <TextInput
                        placeholder="New Family Name"
                        value={newFamilyName}
                        onChange={(e) => setNewFamilyName(e.currentTarget.value)}
                    />
                    <Button onClick={handleAddNewFamily}>Add Family</Button>
                </Group>
                <Button onClick={handleSaveFamilies} fullWidth mt="xl">Save Changes</Button>
            </Modal>

            {/* Payment Modal */}
            <Modal opened={paymentModalOpened} onClose={() => setPaymentModalOpened(false)} title={isEditingPayment ? 'Edit Payment' : 'Add New Payment'}>
                <Select
                    label="From"
                    data={families.map(f => ({ value: f.id, label: f.name }))}
                    value={paymentFrom}
                    onChange={setPaymentFrom}
                    required
                    mb="md"
                />
                <Select
                    label="To"
                    data={families.map(f => ({ value: f.id, label: f.name }))}
                    value={paymentTo}
                    onChange={setPaymentTo}
                    required
                    mb="md"
                />
                <NumberInput label="Amount" value={paymentAmount} onChange={(val) => setPaymentAmount(val || 0)} min={0} precision={2} required mb="md" />
                <Switch label="Paid" checked={paymentPaid} onChange={(e) => setPaymentPaid(e.currentTarget.checked)} mb="lg" />
                <Button onClick={handlePaymentSubmit} fullWidth>
                    {isEditingPayment ? 'Save Changes' : 'Add Payment'}
                </Button>
            </Modal>
        </Container>
    );
}

export default ProjectPage;
