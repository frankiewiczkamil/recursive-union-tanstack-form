import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { createFormHook, createFormHookContexts } from '@tanstack/react-form';

type MaxNestingDepth = 3;
type Folder<Depth extends number = MaxNestingDepth> = {
  type: 'folder';
  name: string;
  children: Depth extends 0 ? [] : Child<[-1, 0, 1, 2][Depth]>[];
};

type File = {
  type: 'file';
  name: string;
};

type Child<D extends number = MaxNestingDepth> = File | Folder<D>;

const isFolder = (thing: Child): thing is Folder => thing.type === 'folder';

const { fieldContext, formContext } = createFormHookContexts();

export const { useAppForm, withFieldGroup } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {},
  formComponents: {},
});

const FileComponent = withFieldGroup({
  defaultValues: { name: 'file', type: 'file' } as Child,
  props: {},
  render: function ({ group }) {
    return <group.Field name="name">{({ state: { value } }) => value}</group.Field>;
  },
});

const FolderComponent = withFieldGroup({
  defaultValues: {
    type: 'folder',
    name: 'root',
    children: [],
  } as Child,
  props: {},
  render: function ({ group }) {
    return (
      <>
        <group.Field name="name">{({ state: { value } }) => value}</group.Field>
        <ul>
          <group.Field mode="array" name="children">
            {childrenGroup =>
              childrenGroup.state.value.map((child, index) => {
                return (
                  <li>
                    {isFolder(child) ? (
                      <FolderComponent key={index} form={group} fields={`children[${index}]`} />
                    ) : (
                      <FileComponent key={index} form={group} fields={`children[${index}]`} />
                    )}
                  </li>
                );
              })
            }
          </group.Field>
        </ul>
      </>
    );
  },
});

function App() {
  const form = useAppForm({
    defaultValues: {
      root: {
        type: 'folder',
        name: 'root',
        children: [
          {
            type: 'file',
            name: 'file1.txt',
          },
          {
            type: 'folder',
            name: 'subfolder1',
            children: [
              {
                type: 'file',
                name: 'file2.txt',
              },
              {
                type: 'folder',
                name: 'subfolder2',
                children: [],
              },
            ],
          },
        ],
      } as Folder,
    } as const,
  });

  return (
    <form>
      <ul>
        <li>
          <FolderComponent form={form} fields="root" />
        </li>
      </ul>
    </form>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
