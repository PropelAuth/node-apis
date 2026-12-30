import { RateLimitedException } from "../exceptions"
import { httpRequest } from "../http"
import { ScimGroupResultPage, ScimGroup, FetchOrgScimGroupsRequest, FetchScimGroupRequest } from "../scim"
import { formatQueryParameters, isValidId, parseSnakeCaseToCamelCase } from "../utils"

const SCIM_GROUPS_PATH = "/api/backend/v1/scim"

// GET
export function fetchOrgScimGroups(
    authUrl: URL,
    integrationApiKey: string,
    fetchOrgScimGroupsRequest: FetchOrgScimGroupsRequest
): Promise<ScimGroupResultPage> {
    if (!isValidId(fetchOrgScimGroupsRequest.orgId)) {
        return Promise.reject(new Error("orgId is not a valid ID"))
    }

    const request = {
        page_size: fetchOrgScimGroupsRequest.pageSize,
        page_number: fetchOrgScimGroupsRequest.pageNumber,
        user_id: fetchOrgScimGroupsRequest.userId,
    }
    const queryString = formatQueryParameters(request)

    return httpRequest(
        authUrl,
        integrationApiKey,
        `${SCIM_GROUPS_PATH}/${fetchOrgScimGroupsRequest.orgId}/groups?${queryString}`,
        "GET"
    ).then((httpResponse) => {
        if (httpResponse.statusCode === 401) {
            throw new Error("integrationApiKey is incorrect")
        } else if (httpResponse.statusCode === 429) {
            throw new RateLimitedException(httpResponse.response)
        } else if (httpResponse.statusCode && httpResponse.statusCode === 404) {
            throw new Error("Organization not found")
        } else if (httpResponse.statusCode && httpResponse.statusCode >= 400) {
            throw new Error("Unknown error when fetching SCIM groups")
        }

        return parseSnakeCaseToCamelCase(httpResponse.response)
    })
}

export function fetchScimGroup(
    authUrl: URL,
    integrationApiKey: string,
    fetchScimGroupRequest: FetchScimGroupRequest
): Promise<ScimGroup> {
    const { orgId, groupId } = fetchScimGroupRequest
    if (!isValidId(orgId)) {
        return Promise.reject(new Error("orgId is not a valid ID"))
    }
    if (!isValidId(groupId)) {
        return Promise.reject(new Error("groupId is not a valid ID"))
    }

    const request = {
        members_page_size: fetchScimGroupRequest.membersPageSize,
        members_page_number: fetchScimGroupRequest.membersPageNumber,
    }
    const queryString = formatQueryParameters(request)
    return httpRequest(
        authUrl,
        integrationApiKey,
        `${SCIM_GROUPS_PATH}/${orgId}/groups/${groupId}?${queryString}`,
        "GET"
    ).then((httpResponse) => {
        if (httpResponse.statusCode === 401) {
            throw new Error("integrationApiKey is incorrect")
        } else if (httpResponse.statusCode === 429) {
            throw new RateLimitedException(httpResponse.response)
        } else if (httpResponse.statusCode && httpResponse.statusCode === 404) {
            throw new Error("Organization not found")
        } else if (httpResponse.statusCode && httpResponse.statusCode >= 400) {
            throw new Error("Unknown error when fetching SCIM group")
        }

        return parseSnakeCaseToCamelCase(httpResponse.response)
    })
}
