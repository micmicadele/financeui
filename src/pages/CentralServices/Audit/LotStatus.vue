<script setup lang="ts">
import PageContainer from 'src/components/PageContainer.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { onMounted, reactive } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { SessionStorage } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { useAuditStore } from 'src/stores/gardens/CentralServices/Audit/audit-store';

const formdata = reactive({
  branch_code: '',
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_code',
  model: formdata,
});

const { getBranchAccess, getSessionStorage } = useAuthStore();
const { extractLots } = useAuditStore();
const { pageLoading } = useNotify();
const { getItem } = SessionStorage;
const company = getItem('company');

const currentUser = <ICurrentUser>getSessionStorage();

const handleBranchOnChange = (branch: any) => {
  formdata.branch_code = branch.branch_code;
};

const handleExtract = async () => {
  console.log(formdata.branch_code);

  await extractLots(formdata.branch_code);
};

onMounted(async () => {
  pageLoading(true);
  const response = await getBranchAccess(currentUser.user.EmpId, company);
  optionBranch.options = optionBranch.optionClone = response;
  pageLoading(false);
});
</script>

<template>
  <PageContainer>
    <CardContainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-12 q-px-sm "
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
        />
      </div>
      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="handleExtract"
          />
        </q-btn-group>
      </div>
    </CardContainer>
  </PageContainer>
</template>
