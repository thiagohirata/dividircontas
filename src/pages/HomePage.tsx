
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { Card, Title, Text, Button, Container, SimpleGrid, Group } from '@mantine/core';
import { format } from 'date-fns';
import { IconBraces } from '@tabler/icons-react';

function HomePage() {
  const projects = useStore((state) => state.projects);

  return (
    <Container size="md" style={{ marginTop: '2rem' }}>
      <Card shadow="sm" p="lg" mb="xl">
        <Title order={1} align="center" mb="lg">
          Bill Splitting App
        </Title>
        <Text align="center" mb="xl">
          Welcome! Create a new project or select an existing one to manage your shared expenses.
        </Text>
        <Group grow>
          <Button component={Link} to="/new-project">
            Create New Project
          </Button>
          <Button component={Link} to="/new-from-state" variant="outline" leftSection={<IconBraces size={16}/>}>
            Create from State
          </Button>
        </Group>
      </Card>

      {projects.length > 0 && (
        <div>
          <Title order={2} mb="lg">Existing Projects</Title>
          <SimpleGrid cols={1} spacing="lg">
            {projects.sort((a,b) => new Date(b.lastUpdated) - new Date(a.lastUpdated)).map((project) => (
              <Card key={project.id} shadow="sm" p="lg" withBorder component={Link} to={`/project/${project.id}`} style={{ textDecoration: 'none' }}>
                  <Group position="apart">
                    <Title order={4}>{project.name}</Title>
                    <Text size="sm" color="dimmed">
                        Last updated: {format(new Date(project.lastUpdated), 'Pp')}
                    </Text>
                  </Group>
              </Card>
            ))}
          </SimpleGrid>
        </div>
      )}
    </Container>
  );
}

export default HomePage;
