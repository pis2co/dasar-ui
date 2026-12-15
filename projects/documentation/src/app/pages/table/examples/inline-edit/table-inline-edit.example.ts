import {
  DasarTableComponent,
  DasarTableColumn,
  DasarButtonComponent,
  DasarIconComponent,
  DasarChipComponent,
  DasarInputComponent,
  DasarSelectComponent,
  DasarSelectOption,
} from 'dasar-ui';
import { FormsModule } from '@angular/forms';
import { Component } from '@angular/core';

@Component({
  styles: [
    ':host { display: block; min-width: 0; width: 100%; max-width: 100%; box-sizing: border-box; }',
    'dasar-table { min-width: 0; max-width: 100%; box-sizing: border-box; }',
  ],
  imports: [
    FormsModule,
    DasarTableComponent,
    DasarButtonComponent,
    DasarIconComponent,
    DasarChipComponent,
    DasarInputComponent,
    DasarSelectComponent,
  ],
  templateUrl: './table-inline-edit.example.html',
  selector: 'app-table-inline-edit',
  standalone: true,
})
export class TableInlineEditExample {
  protected columns: DasarTableColumn[] = [
    { key: 'id', label: 'ID', width: '60px' },
    { key: 'name', label: 'Employee Name' },
    { key: 'role', label: 'Role', width: '150px' },
    { key: 'actions', label: '', align: 'right', width: '160px' },
  ];
  protected roles: DasarSelectOption[] = ['Admin', 'Editor', 'Viewer'].map((role) => ({
    label: role,
    value: role,
  }));
  protected employees = [
    { id: '1', name: 'Alice Smith', role: 'Admin', isEditing: false },
    { id: '2', name: 'Bob Jones', role: 'Viewer', isEditing: false },
  ];

  startEdit(row: any) {
    row.isEditing = true;
    row.editName = row.name;
    row.editRole = row.role;
  }

  saveEdit(row: any) {
    row.isEditing = false;
    row.name = row.editName;
    row.role = row.editRole;
  }

  cancelEdit(row: any) {
    row.isEditing = false;
  }
}
