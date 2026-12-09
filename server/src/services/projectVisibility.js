import { OrganizationMembership } from '../models/OrganizationMembership.js';
import { ProjectMembership } from '../models/ProjectMembership.js';
import { ORG_ROLES, ROLES } from '../config/constants.js';

export async function projectVisibility(user) {
  if (user.role === ROLES.ADMIN) return {};
  const [organizations, projects] = await Promise.all([
    OrganizationMembership.find({ user: user._id }).select('organization role').lean(),
    ProjectMembership.find({ user: user._id }).select('project').lean()
  ]);
  const administered = organizations.filter(({ role }) => [ORG_ROLES.OWNER, ORG_ROLES.ADMIN].includes(role));
  return {
    $or: [
      { manager: user._id },
      { _id: { $in: projects.map(({ project }) => project) } },
      { organization: { $in: administered.map(({ organization }) => organization) } },
      { isPrivate: false, organization: { $in: organizations.map(({ organization }) => organization) } }
    ]
  };
}
