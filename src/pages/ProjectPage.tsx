import { useParams } from 'react-router-dom';
import { useStore } from '../store';
import { useState, useMemo, useEffect } from 'react';
import { Card, Title, Text, Button, Modal, TextInput, NumberInput, Select, MultiSelect, Table, Container, Group, Badge, ActionIcon, SimpleGrid, Switch, List } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { IconTrash, IconBraces, IconSettings, IconCirclePlus } from '@tabler/icons-react';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(amount);
};

function ProjectPage() {
    const { id: projectId } = useParams();
    const { projects, updateProject, clearPayments, addItem, updateItem, deleteItem, addPayment, updatePayment, deletePayment, getProjectAsState } = useStore();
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

    const familyDetails = useMemo(() => {
        return families.map(family => {
            const totalPaid = items
                .filter(item => item.paidBy === family.id)
                .reduce((acc, item) => acc + item.value, 0);

            const familyCost = valuePerPerson * family.members;

            const paymentsSent = payments
                .filter(p => p.from === family.id)
                .reduce((acc, p) => acc + p.amount, 0);

            const paymentsReceived = payments
                .filter(p => p.to === family.id)
                .reduce((acc, p) => acc + p.amount, 0);

            const initialBalance = totalPaid - familyCost;
            const finalBalance = initialBalance + paymentsSent - paymentsReceived;

            return {
                ...family,
                totalPaid,
                familyCost,
                initialBalance,
                finalBalance,
            };
        });
    }, [families, items, payments, valuePerPerson]);

    const paymentSummary = useMemo(() => {
        const toPay = familyDetails.filter(f => Math.round(f.finalBalance * 100) < 0).map(f => ({ ...f, amount: -f.finalBalance }));
        const toReceive = familyDetails.filter(f => Math.round(f.finalBalance * 100) > 0).map(f => ({ ...f, amount: f.finalBalance }));

        // Simplified transaction calculation
        let transactions = [];
        let payers = [...toPay];
        let receivers = [...toReceive];

        while (payers.length > 0 && receivers.length > 0) {
            let payer = payers[0];
            let receiver = receivers[0];

            const amount = Math.min(payer.amount, receiver.amount);

            transactions.push({ from: payer.id, to: receiver.id, amount });

            payer.amount -= amount;
            receiver.amount -= amount;

            if (payer.amount < 0.01) payers.shift();
            if (receiver.amount < 0.01) receivers.shift();
        }

        return { toPay, toReceive, transactions };
    }, [familyDetails]);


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

    const handleItemDelete = () => {
        if (isEditingItem && editingItem) {
            deleteItem(projectId, editingItem.id);
            setItemModalOpened(false);
        }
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

    const handlePaymentDelete = () => {
        if (isEditingPayment && editingPayment) {
            deletePayment(projectId, editingPayment.id);
            setPaymentModalOpened(false);
        }
    };

    const handleSuggestedTransactionClick = (transaction) => {
        addPayment(projectId, { ...transaction, paid: false });
    };

    const allTags = [...new Set([...items.flatMap((item) => item.tags), 'Food', 'Alcohol', 'Transport'])];

    return (
        <Container size="md">
            <Card >
                <Group mb="lg">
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
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>Family</Table.Th>
                            <Table.Th>Members</Table.Th>
                            <Table.Th>Total Cost</Table.Th>
                            <Table.Th>Total Paid</Table.Th>
                            <Table.Th>To Pay/Receive</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {familyDetails.map((family) => (
                            <Table.Tr key={family.id}>
                                <Table.Td>{family.name}</Table.Td>
                                <Table.Td>{family.members}</Table.Td>
                                <Table.Td>{formatCurrency(family.familyCost)}</Table.Td>
                                <Table.Td>{formatCurrency(family.totalPaid)}</Table.Td>
                                <Table.Td style={{ color: family.initialBalance >= 0 ? 'green' : 'red' }}>
                                    {formatCurrency(family.initialBalance)}
                                </Table.Td>
                            </Table.Tr>
                        ))}
                    </Table.Tbody>
                </Table>

                <Group position="apart" mb="md">
                    <Title order={3}>Expenses</Title>
                    <ActionIcon radius="xl"
                        color="gray" aria-label="New expense" variant="subtle" onClick={handleOpenAddItemModal}><IconCirclePlus size={16} /></ActionIcon >
                </Group>

                {items.length === 0 ? (
                    <Text align="center">No expense yet. Add one!</Text>
                ) : (
                    <Table highlightOnHover>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Description</Table.Th>
                                <Table.Th>Value</Table.Th>
                                <Table.Th>Paid By</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {items.map(item => (
                                <Table.Tr key={item.id} onClick={() => handleOpenEditItemModal(item)} style={{ cursor: 'pointer' }}>
                                    <Table.Td>{item.description} {item.tags.map(tag => <Badge key={tag} mr={5}>{tag}</Badge>)}</Table.Td>
                                    <Table.Td>{formatCurrency(item.value)}</Table.Td>
                                    <Table.Td>{familyNameMap[item.paidBy] || 'N/A'}</Table.Td>

                                </Table.Tr>
                            ))}
                        </Table.Tbody>
                        <Table.Tfoot>
                            <Table.Tr>
                                <Table.Td><b>Total</b></Table.Td>
                                <Table.Td><b>{formatCurrency(totalValue)}</b></Table.Td>
                                <Table.Td colSpan={2}></Table.Td>
                            </Table.Tr>
                            <Table.Tr>
                                <Table.Td><b>Price per person</b></Table.Td>
                                <Table.Td><b>{formatCurrency(valuePerPerson)}</b></Table.Td>
                                <Table.Td colSpan={2}></Table.Td>
                            </Table.Tr>
                        </Table.Tfoot>
                    </Table>
                )}

                <Group position="apart" mb="md" mt="xl">
                    <Title order={3}>Payments</Title>
                    <Group gap="sm">
                        <ActionIcon radius="xl"
                            color="gray" aria-label="Add payment" variant="subtle" onClick={handleOpenAddPaymentModal}><IconCirclePlus size={16} /></ActionIcon>
                        <ActionIcon radius="xl"
                            color="gray" aria-label="Clear payments" variant="subtle" onClick={() => clearPayments(projectId)}><IconTrash size={16} /></ActionIcon>
                    </Group>
                </Group>

                {paymentSummary.toPay?.length > 0 && paymentSummary.toReceive?.length > 0 && <>
                    <Card withBorder p="md" mb="lg">
                        <Title order={4} mb="sm">Pending payments</Title>
                        <SimpleGrid cols={2} spacing="lg">
                            <div>
                                <Text size="sm">To Pay</Text>
                                <List size="sm">
                                    {paymentSummary.toPay.map(f => (
                                        <List.Item key={f.id}>{f.name}: <Text c="red" span>{formatCurrency(f.finalBalance)}</Text>

                                        </List.Item>
                                    ))}
                                </List>
                            </div>
                            <div>
                                <Text size="sm">To Receive</Text>
                                <List size="sm">
                                    {paymentSummary.toReceive.map(f => (
                                        <List.Item key={f.id}>{f.name}: <Text c="green" span>{formatCurrency(f.finalBalance)}</Text> </List.Item>
                                    ))}
                                </List>
                            </div>
                        </SimpleGrid>

                        {paymentSummary.transactions?.length > 0 && <>
                            <Title order={5} mt="md" mb="sm">Suggested Transactions</Title>
                            <List size="sm">
                                {paymentSummary.transactions.map((t, i) => (
                                    <List.Item key={i} onClick={() => handleSuggestedTransactionClick(t)} style={{ cursor: 'pointer' }}>
                                        {familyNameMap[t.from]} should pay {familyNameMap[t.to]} <Text color="blue" span>{formatCurrency(t.amount)}</Text>
                                    </List.Item>
                                ))}
                            </List>
                        </>}

                    </Card>
                </>}


                {payments.length === 0 ? (
                    <Text align="center">No payments yet.</Text>
                ) : (
                    <Table highlightOnHover>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>From</Table.Th>
                                <Table.Th>To</Table.Th>
                                <Table.Th>Amount</Table.Th>
                                <Table.Th>Status</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {payments.map(p => (
                                <Table.Tr key={p.id} onClick={() => handleOpenEditPaymentModal(p)} style={{ cursor: 'pointer' }}>
                                    <Table.Td>{familyNameMap[p.from]}</Table.Td>
                                    <Table.Td>{familyNameMap[p.to]}</Table.Td>
                                    <Table.Td>{formatCurrency(p.amount)}</Table.Td>
                                    <Table.Td>{p.paid ? <Badge color="green">Paid</Badge> : <Badge color="orange">Pending</Badge>}</Table.Td>
                                </Table.Tr>
                            ))}
                        </Table.Tbody>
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
                <Group grow>
                    <Button onClick={handleItemSubmit} >
                        {isEditingItem ? 'Save Changes' : 'Add Item'}
                    </Button>
                    {isEditingItem && <Button color="red" onClick={handleItemDelete}>Delete</Button>}
                </Group>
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
                            onChange={(val) => handleFamilyChange(family.id, 'members', val ?? 1)}
                            min={0}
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
                <Group grow>
                    <Button onClick={handlePaymentSubmit} >
                        {isEditingPayment ? 'Save Changes' : 'Add Payment'}
                    </Button>
                    {isEditingPayment && <Button color="red" onClick={handlePaymentDelete}>Delete</Button>}
                </Group>
            </Modal>
        </Container>
    );
}

export default ProjectPage;
