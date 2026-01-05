
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { v4 as uuidv4 } from 'uuid';
import { Card, Title, Text, TextInput, NumberInput, Button, Container } from '@mantine/core';

function HomePage() {
  const [name, setName] = useState('');
  const [people, setPeople] = useState(2);
  const navigate = useNavigate();
  const addProject = useStore((state) => state.addProject);

  const handleSubmit = (e) => {
    e.preventDefault();
    const id = uuidv4();
    addProject({ id, name, people: Array.from({ length: people }, (_, i) => `Person ${i + 1}`), items: [] });
    navigate(`/project/${id}`);
  };

  return (
    <Container size="sm" style={{ marginTop: '2rem' }}>
      <Card shadow="sm" p="lg">
        <Title order={1} align="center" mb="lg">
          Bill Splitting App
        </Title>
        <form onSubmit={handleSubmit}>
          <TextInput
            label="Project Name"
            placeholder="Enter project name"
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            required
            mb="md"
          />
          <NumberInput
            label="Number of People"
            value={people}
            onChange={(val) => setPeople(val || 2)}
            min={2}
            required
            mb="lg"
          />
          <Button type="submit" fullWidth>
            Create Project
          </Button>
        </form>
      </Card>
    </Container>
  );
}

export default HomePage;
