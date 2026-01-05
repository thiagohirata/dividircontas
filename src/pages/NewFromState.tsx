
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Card, Title, Text, Button, Container, Textarea } from '@mantine/core';

function NewFromStatePage() {
    const [state, setState] = useState('');
    const [error, setError] = useState('');
    const addProjectFromState = useStore((state) => state.addProjectFromState);
    const navigate = useNavigate();

    const handleSubmit = () => {
        try {
            const newProject = addProjectFromState(state);
            navigate(`/project/${newProject.id}`);
        } catch (e) {
            setError('Invalid project state. Please check the format.');
            console.error(e);
        }
    };

    return (
        <Container size="sm" style={{ marginTop: '2rem' }}>
            <Card shadow="sm" p="lg">
                <Title order={1} align="center" mb="lg">
                    Create Project from State
                </Title>
                <Textarea
                    placeholder='Paste project state here'
                    label="Project State"
                    value={state}
                    onChange={(event) => setState(event.currentTarget.value)}
                    minRows={10}
                    mb="lg"
                    error={error}
                    required
                />
                <Button onClick={handleSubmit} fullWidth>
                    Create Project
                </Button>
            </Card>
        </Container>
    );
}

export default NewFromStatePage;
