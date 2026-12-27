import { Alert, Button, Form, Input } from 'antd';

export interface ProjectFormValues {
    name: string;
    description: string;
}

interface ProjectFormProps {
    initialValues?: ProjectFormValues;
    submitLabel: string;
    onSubmit: (values: ProjectFormValues) => void;
    isPending: boolean;
    error: string | null;
    onDismissError: () => void;
}

/** Shared by the create and edit flows — both post name + description. */
export default function ProjectForm({
    initialValues,
    submitLabel,
    onSubmit,
    isPending,
    error,
    onDismissError,
}: ProjectFormProps) {
    return (
        <Form<ProjectFormValues>
            layout="vertical"
            requiredMark={false}
            initialValues={initialValues}
            onFinish={onSubmit}
            onValuesChange={onDismissError}
            size="large"
        >
            {error && (
                <Alert type="error" message={error} showIcon closable className="!mb-5" onClose={onDismissError} />
            )}

            <Form.Item
                name="name"
                label="Project name"
                rules={[
                    { required: true, message: 'Project name is required' },
                    { max: 255, message: 'Use 255 characters or fewer' },
                ]}
            >
                <Input placeholder="Mobile App" autoFocus />
            </Form.Item>

            <Form.Item name="description" label="Description">
                <Input.TextArea
                    placeholder="What is this project about?"
                    autoSize={{ minRows: 3, maxRows: 6 }}
                />
            </Form.Item>

            <Form.Item className="!mb-0">
                <Button type="primary" htmlType="submit" loading={isPending} block>
                    {submitLabel}
                </Button>
            </Form.Item>
        </Form>
    );
}
